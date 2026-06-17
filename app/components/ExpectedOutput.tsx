interface Props {
  output: string;
}

export default function ExpectedOutput({ output }: Props) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
        Expected Output
      </h2>
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="flex items-center gap-1.5 border-b border-zinc-800 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
          <span className="ml-2 text-xs text-zinc-500">terminal output</span>
        </div>
        <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-relaxed text-emerald-300 whitespace-pre-wrap break-words">
          {output}
        </pre>
      </div>
    </div>
  );
}
