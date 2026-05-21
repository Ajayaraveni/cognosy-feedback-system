type Variant = "dark" | "light";

export function CognosyFooter({
  variant = "light",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  const muted =
    variant === "dark"
      ? "text-zinc-500"
      : "text-zinc-400 dark:text-zinc-500";
  const accent =
    variant === "dark"
      ? "text-zinc-200"
      : "text-zinc-700 dark:text-zinc-200";

  return (
    <footer
      className={`flex items-center justify-center gap-1.5 py-6 text-[11px] tracking-tight ${muted} ${className}`}
    >
      <span className="opacity-80">Powered by</span>
      <a
        href="https://cognosy.ai"
        target="_blank"
        rel="noopener noreferrer"
        className={`group inline-flex items-center gap-1 font-medium ${accent} transition-opacity hover:opacity-100 opacity-90`}
      >
        <Mark variant={variant} />
        <span>Cognosy</span>
      </a>
    </footer>
  );
}

function Mark({ variant }: { variant: Variant }) {
  const grad =
    variant === "dark"
      ? "from-indigo-400 via-purple-400 to-pink-400"
      : "from-indigo-500 via-purple-500 to-pink-500";
  return (
    <span
      className={`h-2 w-2 rounded-[3px] bg-gradient-to-br ${grad} shadow-[0_0_8px_-2px] shadow-purple-500/40`}
      aria-hidden
    />
  );
}
