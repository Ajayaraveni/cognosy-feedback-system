import { initials } from "../utils";

const palettes = [
  "from-indigo-500 via-violet-500 to-blue-500",
  "from-fuchsia-500 via-purple-500 to-indigo-500",
  "from-blue-500 via-cyan-500 to-indigo-500",
  "from-violet-500 via-indigo-500 to-sky-500",
  "from-rose-500 via-pink-500 to-violet-500",
  "from-emerald-500 via-teal-500 to-indigo-500",
];

function paletteFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return palettes[h % palettes.length];
}

const sizeMap = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-base",
} as const;

export function BrandAvatar({
  name,
  logoUrl,
  size = "md",
  ring = false,
}: {
  name: string;
  logoUrl?: string | null;
  size?: keyof typeof sizeMap;
  ring?: boolean;
}) {
  const sz = sizeMap[size];
  const ringCls = ring ? "ring-2 ring-white/10 shadow-lg shadow-indigo-500/20" : "";

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className={`${sz} ${ringCls} rounded-xl object-cover bg-white/5`}
      />
    );
  }

  const gradient = paletteFor(name || "?");
  return (
    <div
      className={`${sz} ${ringCls} relative shrink-0 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center font-semibold text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,0.6)] overflow-hidden`}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="relative tracking-tight">{initials(name)}</span>
    </div>
  );
}

export function CustomerAvatar({
  name,
  tone = "indigo",
}: {
  name: string | null;
  tone?: "indigo" | "rose" | "emerald" | "amber";
}) {
  const toneCls: Record<string, string> = {
    indigo: "from-indigo-500 via-violet-500 to-blue-500",
    rose: "from-rose-500 via-pink-500 to-fuchsia-500",
    emerald: "from-emerald-500 via-teal-500 to-cyan-500",
    amber: "from-amber-500 via-orange-500 to-rose-500",
  };
  return (
    <div
      className={`relative h-10 w-10 shrink-0 rounded-full bg-gradient-to-br ${toneCls[tone]} text-white text-xs font-semibold flex items-center justify-center shadow-[0_6px_18px_-6px_rgba(99,102,241,0.55)] overflow-hidden`}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="relative">{initials(name)}</span>
    </div>
  );
}
