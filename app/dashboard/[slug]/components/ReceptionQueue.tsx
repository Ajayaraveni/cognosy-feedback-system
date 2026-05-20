import type { Interaction } from "../types";
import { timeAgo } from "../utils";
import { CustomerAvatar } from "./BrandAvatar";
import { EmptyState } from "./EmptyState";

export function ReceptionQueue({ items }: { items: Interaction[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Queue is empty"
        description="New customers added via the receptionist form will appear here while awaiting feedback automation."
      />
    );
  }
  return (
    <ul className="divide-y divide-white/[0.04]">
      {items.map((c) => (
        <li
          key={c.id}
          className="group relative flex items-center gap-4 p-5 transition-all duration-300 hover:bg-white/[0.02]"
        >
          <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <CustomerAvatar name={c.customer_name} tone="indigo" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-400 ring-2 ring-zinc-950" />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
              {c.customer_name ?? "Unknown"}
            </p>
            <p className="text-xs text-zinc-500">
              <span className="font-mono">{c.customer_phone ?? "—"}</span>
              {c.customer_area ? (
                <span className="text-zinc-600"> · {c.customer_area}</span>
              ) : null}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[10px] uppercase tracking-[0.12em] text-zinc-600">
              Added {timeAgo(c.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-300 ring-1 ring-amber-500/30 shadow-[0_0_18px_-6px_rgba(245,158,11,0.6)]">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Pending feedback
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
