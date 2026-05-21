"use client";

export type StatusFilter = "all" | "awaiting_reply" | "sent" | "open" | "closed";

export function FilterBar({
  query,
  onQuery,
  status,
  onStatus,
  showStatusFilter = true,
}: {
  query: string;
  onQuery: (s: string) => void;
  status: StatusFilter;
  onStatus: (s: StatusFilter) => void;
  showStatusFilter?: boolean;
}) {
  const options: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "awaiting_reply", label: "Pending" },
    { id: "sent", label: "Sent" },
    { id: "open", label: "Open" },
    { id: "closed", label: "Closed" },
  ];

  return (
    <div className="flex flex-col gap-3 px-5 sm:px-6 py-3.5 border-b border-white/[0.05] sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-3.5-3.5" />
          </svg>
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by name or phone…"
          className="w-full rounded-lg border border-white/[0.06] bg-white/[0.02] py-2 pl-9 pr-3 text-[13px] text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-indigo-400/40 focus:bg-white/[0.04] focus:ring-2 focus:ring-indigo-500/15"
        />
        {query && (
          <button
            onClick={() => onQuery("")}
            aria-label="Clear"
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.06]"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {showStatusFilter && (
        <div className="flex items-center gap-1 overflow-x-auto -mx-1 px-1">
          {options.map((o) => {
            const active = status === o.id;
            return (
              <button
                key={o.id}
                onClick={() => onStatus(o.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold tracking-tight transition-all duration-200 ${
                  active
                    ? "bg-white/[0.06] text-white ring-1 ring-white/10"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
