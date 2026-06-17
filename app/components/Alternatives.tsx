import { Alternative } from "@/app/types";

const PLATFORM_STYLES: Record<Alternative["platform"], { badge: string; icon: string }> = {
  Linux: {
    badge: "bg-orange-900/50 text-orange-300 border border-orange-700/40",
    icon: "🐧",
  },
  macOS: {
    badge: "bg-zinc-800 text-zinc-300 border border-zinc-600/40",
    icon: "🍎",
  },
  Windows: {
    badge: "bg-blue-900/50 text-blue-300 border border-blue-700/40",
    icon: "🪟",
  },
};

interface Props {
  alternatives: Alternative[];
}

export default function Alternatives({ alternatives }: Props) {
  if (!alternatives.length) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
        Alternatives &amp; Cross-Platform
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {alternatives.map((alt, i) => {
          const styles = PLATFORM_STYLES[alt.platform];
          return (
            <div
              key={i}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{styles.icon}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.badge}`}>
                  {alt.platform}
                </span>
              </div>
              <code className="block rounded-lg bg-zinc-950 px-3 py-2 font-mono text-xs text-emerald-300 break-all">
                {alt.command}
              </code>
              <p className="text-xs leading-relaxed text-zinc-500">{alt.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
