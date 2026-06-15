# Command-Visualizer

> See exactly what happens behind the scenes when you run any CLI, Docker, or Kubernetes command — powered by **Llama 3.3-70B via Groq**.

![App Screenshot](./public/screenshot.png)

---

## What it does

Type a command like `kubectl get pods`, `docker run -d nginx`, or just `ls -la` and the app breaks it down step by step — from the CLI binary parsing args all the way down to kernel system calls. Even bare commands with no arguments (e.g. just `kubectl` or `docker`) are explained: binary invocation, config/env resolution, help text generation, and exit behavior.

Each explanation includes:
- **A one-sentence summary** of what the command does
- **3–7 numbered steps** with a title, technical detail, and a layer badge (`CLI`, `Daemon/API`, or `Kernel/Runtime`)
- **A color-coded SVG flow diagram** connecting all steps top to bottom with arrows

---

## Screenshot

| Input | Output |
|---|---|
| Type any command in the terminal-style input | Get a step-by-step breakdown with a live flow diagram |

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + dark mode |
| AI model | Llama 3.3-70B-Versatile |
| AI provider | [Groq](https://groq.com) (free tier) |
| Notifications | react-hot-toast |
| Font | Geist Sans / Geist Mono |

---

## Project structure

```
app/
├── api/
│   └── explain/
│       └── route.ts          # POST /api/explain — calls Groq, parses + validates JSON
├── components/
│   ├── CommandInput.tsx       # Terminal-style input box + example command chips
│   ├── StepCard.tsx           # Numbered card with layer badge and detail text
│   └── FlowDiagram.tsx        # SVG vertical flow diagram, color-coded by layer
├── types.ts                   # Shared TypeScript types (ExplainResponse, Step, Layer)
├── layout.tsx                 # Root layout — Toaster provider, metadata, dark bg
├── page.tsx                   # Main page — state, fetch, loading skeleton, results
└── globals.css                # Tailwind import + dark base styles
.env.local                     # GROQ_API_KEY (gitignored)
```

---

## Getting started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd command-visualizer
npm install
```

### 2. Get a free Groq API key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up (no credit card required)
3. Navigate to **API Keys** → **Create API Key**
4. Copy the key

### 3. Set up environment

Create a `.env.local` file in the project root:

```bash
GROQ_API_KEY=gsk_your_key_here
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How it works

### Frontend

1. The user types a command in the terminal-style `CommandInput` and hits **Explain** (or presses Enter).
2. The page POSTs to `/api/explain` and shows a loading skeleton while waiting.
3. On success, it renders:
   - The echoed command and a one-sentence summary
   - A column of `StepCard` components (numbered, with layer badges)
   - A sticky `FlowDiagram` SVG on the right showing the execution flow

### Backend (`/api/explain`)

1. Validates the incoming `command` string (max 500 chars).
2. Calls **Groq's chat completions API** (`llama-3.3-70b-versatile`) with a strict system prompt that demands JSON only.
3. Uses `response_format: { type: "json_object" }` to guarantee valid JSON output.
4. Strips any stray markdown fences and extracts the first `{...}` block as a safety net.
5. Validates the parsed object matches the expected shape before returning it.

### Layer color coding

| Layer | Color | Meaning |
|---|---|---|
| `CLI` | Blue | Argument parsing, flag resolution, config loading in the binary |
| `Daemon/API` | Teal | Communication with a background service (Docker daemon, kube-apiserver, etc.) |
| `Kernel/Runtime` | Coral/Rose | System calls, namespaces, cgroups, container runtimes, filesystem ops |

---

## Example commands to try

| Command | What you'll learn |
|---|---|
| `kubectl get pods` | API authentication → list request → etcd read → pod serialization |
| `docker run -d nginx` | Image pull → layer extraction → namespace/cgroup setup → container start |
| `ls -la` | Arg parsing → `getdents64` syscall → inode stat → terminal formatting |
| `git commit -m 'init'` | Index read → tree/commit object write → ref update |
| `kubectl` | Binary invocation → kubeconfig resolution → help text → exit 0 |
| `docker` | Daemon socket check → subcommand dispatch → usage print |

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes | Your Groq API key from [console.groq.com](https://console.groq.com) |

---

## Deploying

### Vercel (recommended)

```bash
npx vercel
```

Set `GROQ_API_KEY` in your Vercel project's environment variables.

### Self-hosted

```bash
npm run build
npm start
```

Make sure `GROQ_API_KEY` is set in the environment before starting.

---

## License

MIT
