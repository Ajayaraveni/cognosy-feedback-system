import type { Interaction } from "../types";
import { timeAgo } from "../utils";
import { CustomerAvatar } from "./BrandAvatar";
import { EmptyState } from "./EmptyState";

function statusPill(status: string | null) {
  const s = (status ?? "").toLowerCase();
  const map: Record<string, { label: string; cls: string; dot: string }> = {
    awaiting_reply: {
      label: "Pending",
      cls: "bg-amber-500/10 text-amber-300 ring-amber-500/30 shadow-[0_0_18px_-6px_rgba(245,158,11,0.6)]",
      dot: "bg-amber-400",
    },
    pending: {
      label: "Pending",
      cls: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
      dot: "bg-amber-400",
    },
    sent: {
      label: "Sent",
      cls: "bg-indigo-500/10 text-indigo-300 ring-indigo-500/30",
      dot: "bg-indigo-400",
    },
    open: {
      label: "Open",
      cls: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
      dot: "bg-rose-400",
    },
    closed: {
      label: "Closed",
      cls: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
      dot: "bg-emerald-400",
    },
  };
  const c =
    map[s] ??
    ({
      label: s ? s.replace(/_/g, " ") : "Unknown",
      cls: "bg-zinc-500/10 text-zinc-300 ring-zinc-500/20",
      dot: "bg-zinc-400",
    } as { label: string; cls: string; dot: string });
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ring-1 ${c.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

export function ReceptionQueue({
  items,
  onSelect,
}: {
  items: Interaction[];
  onSelect?: (item: Interaction) => void;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Queue is empty"
        description="Customers added via the receptionist form will appear here while awaiting feedback automation."
      />
    );
  }
  return (
    <ul className="divide-y divide-white/[0.04]">
      {items.map((c) => {
        const Row = onSelect ? "button" : "div";
        const isPending =
          (c.conv_status ?? "").toLowerCase() === "awaiting_reply";
        return (
          <li key={c.id}>
            <Row
              type={onSelect ? "button" : undefined}
              onClick={onSelect ? () => onSelect(c) : undefined}
              className={`group relative flex w-full items-center gap-4 p-5 text-left transition-all duration-300 hover:bg-white/[0.02] ${
                onSelect ? "cursor-pointer focus:outline-none focus:bg-white/[0.03]" : ""
              }`}
            >
              <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <CustomerAvatar name={c.customer_name} tone="indigo" />
                {isPending && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-400 ring-2 ring-zinc-950" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
                    {c.customer_name ?? "Unknown"}
                  </p>
                  {statusPill(c.conv_status)}
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  <span className="font-mono">{c.customer_phone ?? "—"}</span>
                  {c.customer_area ? (
                    <span className="text-zinc-600"> · {c.customer_area}</span>
                  ) : null}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.12em] text-zinc-600 tabular-nums">
                  {timeAgo(c.created_at)}
                </span>
                {onSelect && (
                  <span className="text-zinc-600 transition-all duration-300 group-hover:text-indigo-300 group-hover:translate-x-0.5">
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
