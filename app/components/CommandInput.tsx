"use client";

import { useState, useRef, KeyboardEvent } from "react";

const EXAMPLES = [
  "kubectl get pods",
  "docker run -d nginx",
  "ls -la",
  "kubectl",
  "docker",
  "git commit -m 'init'",
];

interface Props {
  onSubmit: (command: string) => void;
  loading: boolean;
}

export default function CommandInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit() {
    const cmd = value.trim();
    if (cmd && !loading) onSubmit(cmd);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSubmit();
  }

  function handleExample(cmd: string) {
    setValue(cmd);
    inputRef.current?.focus();
    if (!loading) onSubmit(cmd);
  }

  return (
    <div className="w-full space-y-4">
      {/* Terminal-style input */}
      <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 shadow-lg shadow-black/40 focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
        <span className="shrink-0 font-mono text-emerald-400 select-none">$</span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type any command…"
          disabled={loading}
          spellCheck={false}
          autoComplete="off"
          className="flex-1 bg-transparent font-mono text-sm text-zinc-100 placeholder-zinc-500 outline-none disabled:opacity-50"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !value.trim()}
          className="shrink-0 rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white transition-all hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        >
          {loading ? (
            <span className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Explaining…
            </span>
          ) : (
            "Explain"
          )}
        </button>
      </div>

      {/* Example commands */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-zinc-500 self-center">Try:</span>
        {EXAMPLES.map((cmd) => (
          <button
            key={cmd}
            onClick={() => handleExample(cmd)}
            disabled={loading}
            className="rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 font-mono text-xs text-zinc-300 transition-all hover:border-emerald-600 hover:text-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
