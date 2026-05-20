import type { Interaction } from "../types";
import { timeAgo } from "../utils";
import { CustomerAvatar } from "./BrandAvatar";
import { EmptyState } from "./EmptyState";

export function ResolvedFeed({ items }: { items: Interaction[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No resolved conversations yet"
        description="Closed customer conversations will appear here."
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
          <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CustomerAvatar name={c.customer_name} tone="emerald" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
              {c.customer_name ?? "Unknown"}
            </p>
            <p className="text-xs text-zinc-500 font-mono">
              {c.customer_phone ?? "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-600">
              Closed
            </p>
            <p className="text-xs font-medium text-zinc-300 tabular-nums">
              {timeAgo(c.created_at)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
