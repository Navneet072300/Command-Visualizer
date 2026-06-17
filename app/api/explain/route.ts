import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";
import { ExplainResponse } from "@/app/types";

// Instantiated lazily inside the handler so the missing-key check
// runs at request time (runtime), not during next build (build time).
function getGroq() {
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

const SYSTEM_PROMPT = `You are a systems-programming expert. When given a CLI command (Linux, Docker, or Kubernetes), explain what happens behind the scenes.

Return ONLY a valid JSON object — no markdown fences, no prose — in this exact shape:
{
  "summary": "<one sentence overview>",
  "steps": [
    {
      "title": "<short step title, 3-6 words>",
      "detail": "<1-3 sentences explaining this step>",
      "layer": "<CLI | Daemon/API | Kernel/Runtime>"
    }
  ],
  "expected_output": "<realistic sample of what the terminal actually prints when this command runs successfully, preserve newlines with \\n>",
  "alternatives": [
    {
      "platform": "<Linux | macOS | Windows>",
      "command": "<equivalent command on that platform>",
      "note": "<one short sentence on any difference in behavior or availability>"
    }
  ]
}

Rules:
- 3-7 steps.
- If the command has no subcommand (e.g. bare "kubectl" or "docker"), explain binary invocation: config/env resolution, help text generation, exit behavior.
- layer must be exactly one of: CLI, Daemon/API, Kernel/Runtime
- expected_output: show realistic terminal output (truncate long output with "..." on a new line). If the command produces no output, write "No output (exits 0)".
- alternatives: include 1-3 entries covering Linux, macOS, and/or Windows equivalents. If the command is identical on a platform, still list it and note it is identical. If no equivalent exists on a platform, omit that platform.
- platform must be exactly one of: Linux, macOS, Windows
- Output ONLY the JSON object, nothing else.`;

function stripJsonFences(raw: string): string {
  return raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
}

function extractFirstJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  return start !== -1 && end > start ? text.slice(start, end + 1) : text;
}

function validateResponse(data: unknown): data is ExplainResponse {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  if (typeof d.summary !== "string") return false;
  if (typeof d.expected_output !== "string") return false;
  if (!Array.isArray(d.steps) || d.steps.length < 1) return false;
  if (!Array.isArray(d.alternatives)) return false;
  const stepsOk = d.steps.every(
    (s) =>
      typeof s === "object" &&
      s !== null &&
      typeof (s as Record<string, unknown>).title === "string" &&
      typeof (s as Record<string, unknown>).detail === "string" &&
      ["CLI", "Daemon/API", "Kernel/Runtime"].includes(
        (s as Record<string, unknown>).layer as string
      )
  );
  const altsOk = d.alternatives.every(
    (a) =>
      typeof a === "object" &&
      a !== null &&
      ["Linux", "macOS", "Windows"].includes(
        (a as Record<string, unknown>).platform as string
      ) &&
      typeof (a as Record<string, unknown>).command === "string" &&
      typeof (a as Record<string, unknown>).note === "string"
  );
  return stepsOk && altsOk;
}

export async function POST(req: NextRequest) {
  try {
    const { command } = (await req.json()) as { command?: string };

    if (!command || typeof command !== "string" || !command.trim()) {
      return NextResponse.json({ error: "command is required" }, { status: 400 });
    }

    const trimmed = command.trim().slice(0, 500);

    const chat = await getGroq().chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Explain this command: ${trimmed}` },
      ],
      temperature: 0.2,
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });

    const rawText = chat.choices[0]?.message?.content ?? "";
    const cleaned = extractFirstJson(stripJsonFences(rawText));
    const parsed: unknown = JSON.parse(cleaned);

    if (!validateResponse(parsed)) {
      return NextResponse.json(
        { error: "Unexpected response format from AI" },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("[explain] error:", err);
    const message =
      err instanceof SyntaxError
        ? "Failed to parse AI response as JSON"
        : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
