"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { ExplainResponse } from "@/app/types";
import CommandInput from "@/app/components/CommandInput";
import StepCard from "@/app/components/StepCard";
import FlowDiagram from "@/app/components/FlowDiagram";
import ExpectedOutput from "@/app/components/ExpectedOutput";
import Alternatives from "@/app/components/Alternatives";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [command, setCommand] = useState("");
  const [result, setResult] = useState<ExplainResponse | null>(null);

  async function handleExplain(cmd: string) {
    setLoading(true);
    setCommand(cmd);
    setResult(null);

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: cmd }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }

      const data: ExplainResponse = await res.json();
      setResult(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-10">

        {/* Header */}
        <header className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Llama 3.3 via Groq
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50">
            Command Visualizer
          </h1>
          <p className="text-zinc-400">
            Type any CLI, Docker, or Kubernetes command to see what happens under the hood.
          </p>
        </header>

        {/* Input */}
        <CommandInput onSubmit={handleExplain} loading={loading} />

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-5 w-3/4 rounded-lg bg-zinc-800" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-zinc-800/70" />
            ))}
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="space-y-8">

            {/* Echoed command + summary */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-2">
              <div className="flex items-center gap-2 font-mono text-sm">
                <span className="text-emerald-400">$</span>
                <span className="text-zinc-100">{command}</span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">{result.summary}</p>
            </div>

            {/* Expected output */}
            <ExpectedOutput output={result.expected_output} />

            {/* Layer legend */}
            <div className="flex flex-wrap gap-4 text-xs">
              {[
                { layer: "CLI", color: "bg-blue-400" },
                { layer: "Daemon/API", color: "bg-teal-400" },
                { layer: "Kernel/Runtime", color: "bg-rose-400" },
              ].map(({ layer, color }) => (
                <span key={layer} className="flex items-center gap-1.5 text-zinc-400">
                  <span className={`h-2 w-2 rounded-full ${color}`} />
                  {layer}
                </span>
              ))}
            </div>

            {/* Two-column layout: cards + flow */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Step cards */}
              <div className="space-y-5">
                {result.steps.map((step, i) => (
                  <StepCard key={i} step={step} index={i} />
                ))}
              </div>

              {/* SVG flow diagram */}
              <div className="lg:sticky lg:top-8 lg:self-start">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-zinc-500">
                  Execution Flow
                </h2>
                <FlowDiagram steps={result.steps} />
              </div>
            </div>

            {/* Alternatives */}
            <Alternatives alternatives={result.alternatives} />

          </div>
        )}

        {/* Empty state */}
        {!result && !loading && (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-zinc-600">
            <svg className="h-12 w-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm">Enter a command above or pick an example to get started.</p>
          </div>
        )}
      </div>
    </main>
  );
}
