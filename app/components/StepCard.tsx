import { Step } from "@/app/types";

const LAYER_STYLES: Record<Step["layer"], { badge: string; border: string; dot: string }> = {
  CLI: {
    badge: "bg-blue-900/60 text-blue-300 border border-blue-700/50",
    border: "border-blue-700/30 hover:border-blue-600/60",
    dot: "bg-blue-400",
  },
  "Daemon/API": {
    badge: "bg-teal-900/60 text-teal-300 border border-teal-700/50",
    border: "border-teal-700/30 hover:border-teal-600/60",
    dot: "bg-teal-400",
  },
  "Kernel/Runtime": {
    badge: "bg-rose-900/60 text-rose-300 border border-rose-700/50",
    border: "border-rose-700/30 hover:border-rose-600/60",
    dot: "bg-rose-400",
  },
};

interface Props {
  step: Step;
  index: number;
}

export default function StepCard({ step, index }: Props) {
  const styles = LAYER_STYLES[step.layer];

  return (
    <div
      className={`group relative rounded-xl border bg-zinc-900 p-5 transition-all duration-200 ${styles.border}`}
    >
      {/* Step number */}
      <div className="absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 ring-2 ring-zinc-700 text-xs font-bold text-zinc-300">
        {index + 1}
      </div>

      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-zinc-100 leading-snug">{step.title}</h3>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.badge}`}>
          {step.layer}
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.detail}</p>
    </div>
  );
}
