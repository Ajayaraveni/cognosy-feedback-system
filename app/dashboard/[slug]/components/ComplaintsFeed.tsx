import type { Interaction } from "../types";
import { timeAgo } from "../utils";
import { CustomerAvatar } from "./BrandAvatar";
import { EmptyState } from "./EmptyState";

function statusPill(status: string | null) {
  const s = (status ?? "open").toLowerCase();
  const map: Record<string, string> = {
    open: "bg-rose-500/10 text-rose-300 ring-rose-500/30 shadow-[0_0_18px_-6px_rgba(244,63,94,0.6)]",
    awaiting_reply:
      "bg-amber-500/10 text-amber-300 ring-amber-500/30 shadow-[0_0_18px_-6px_rgba(245,158,11,0.6)]",
    resolved:
      "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30 shadow-[0_0_18px_-6px_rgba(16,185,129,0.5)]",
    closed:
      "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30 shadow-[0_0_18px_-6px_rgba(16,185,129,0.5)]",
    pending: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
    in_progress: "bg-indigo-500/10 text-indigo-300 ring-indigo-500/30",
    escalated: "bg-purple-500/10 text-purple-300 ring-purple-500/30",
  };
  const cls = map[s] ?? "bg-zinc-500/10 text-zinc-300 ring-zinc-500/20";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ring-1 ${cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {s.replace(/_/g, " ")}
    </span>
  );
}

export function ComplaintsFeed({
  items,
  onSelect,
}: {
  items: Interaction[];
  onSelect?: (item: Interaction) => void;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No complaints yet"
        description="When a customer submits negative feedback, it'll appear here."
      />
    );
  }
  return (
    <ul className="divide-y divide-white/[0.04]">
      {items.map((c) => {
        const Row = onSelect ? "button" : "div";
        return (
          <li key={c.id}>
            <Row
              type={onSelect ? "button" : undefined}
              onClick={onSelect ? () => onSelect(c) : undefined}
              className={`group relative block w-full text-left p-5 transition-all duration-300 hover:bg-white/[0.02] ${
                onSelect ? "cursor-pointer focus:outline-none focus:bg-white/[0.03]" : ""
              }`}
            >
              <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-rose-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start gap-4">
                <CustomerAvatar name={c.customer_name} tone="rose" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
                      {c.customer_name ?? "Unknown customer"}
                    </p>
                    {statusPill(c.conv_status)}
                    <span className="ml-auto text-[11px] text-zinc-500 whitespace-nowrap tabular-nums">
                      {timeAgo(c.created_at)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 font-mono">
                    {c.customer_phone ?? "No phone"}
                  </p>
                  {c.complaint_text && (
                    <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-300 line-clamp-3">
                      &ldquo;{c.complaint_text}&rdquo;
                    </p>
                  )}
                </div>
                {onSelect && (
                  <span className="self-center text-zinc-600 transition-all duration-300 group-hover:text-indigo-300 group-hover:translate-x-0.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </span>
                )}
              </div>
            </Row>
          </li>
        );
      })}
    </ul>
  );
}
