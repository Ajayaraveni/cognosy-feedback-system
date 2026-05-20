import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-transparent blur-xl" />
        <div className="relative h-14 w-14 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.02] backdrop-blur-xl flex items-center justify-center text-zinc-300">
          {icon ?? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M8 12h8" />
            </svg>
          )}
        </div>
      </div>
      <h4 className="text-sm font-semibold tracking-tight text-zinc-100">
        {title}
      </h4>
      {description && (
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}
