import type { ReactNode } from "react";
import { AnimatedCounter } from "./AnimatedCounter";

type Tone = "indigo" | "emerald" | "rose" | "amber";

const toneStyles: Record<
  Tone,
  { gradient: string; iconBg: string; iconRing: string; border: string; glow: string }
> = {
  indigo: {
    gradient: "from-indigo-500/25 via-violet-500/10 to-transparent",
    iconBg: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white",
    iconRing: "ring-indigo-500/30",
    border: "from-indigo-500/40 via-violet-500/30 to-transparent",
    glow: "shadow-[0_0_40px_-12px_rgba(99,102,241,0.45)]",
  },
  emerald: {
    gradient: "from-emerald-500/25 via-teal-500/10 to-transparent",
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white",
    iconRing: "ring-emerald-500/30",
    border: "from-emerald-500/40 via-teal-500/30 to-transparent",
    glow: "shadow-[0_0_40px_-12px_rgba(16,185,129,0.45)]",
  },
  rose: {
    gradient: "from-rose-500/25 via-pink-500/10 to-transparent",
    iconBg: "bg-gradient-to-br from-rose-500 to-pink-600 text-white",
    iconRing: "ring-rose-500/30",
    border: "from-rose-500/40 via-pink-500/30 to-transparent",
    glow: "shadow-[0_0_40px_-12px_rgba(244,63,94,0.45)]",
  },
  amber: {
    gradient: "from-amber-500/25 via-orange-500/10 to-transparent",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-600 text-white",
    iconRing: "ring-amber-500/30",
    border: "from-amber-500/40 via-orange-500/30 to-transparent",
    glow: "shadow-[0_0_40px_-12px_rgba(245,158,11,0.45)]",
  },
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "indigo",
}: {
  label: string;
  value: number;
  hint?: string;
  icon: ReactNode;
  tone?: Tone;
}) {
  const t = toneStyles[tone];
  return (
    <div className="group relative">
      {/* Gradient border halo */}
      <div
        className={`absolute -inset-px rounded-2xl bg-gradient-to-br ${t.border} opacity-60 group-hover:opacity-100 transition-opacity duration-500 blur-[0.5px]`}
      />
      <div
        className={`relative overflow-hidden rounded-2xl bg-zinc-950/60 backdrop-blur-xl border border-white/[0.06] p-5 transition-all duration-500 group-hover:-translate-y-0.5 ${t.glow}`}
      >
        <div
          className={`pointer-events-none absolute -top-24 -right-16 h-48 w-48 rounded-full bg-gradient-to-br ${t.gradient} blur-3xl`}
        />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              {label}
            </p>
            <p className="mt-3 text-[2rem] leading-none font-semibold tracking-tight text-white">
              <AnimatedCounter value={value} />
            </p>
            {hint && (
              <p className="mt-2.5 text-[11px] text-zinc-500">{hint}</p>
            )}
          </div>
          <div
            className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ring-1 ${t.iconRing} ${t.iconBg} shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}
