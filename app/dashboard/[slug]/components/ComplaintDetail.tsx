"use client";

import { useEffect, useState, useTransition } from "react";
import type { Interaction } from "../types";
import { formatDateTime } from "../utils";
import { resolveComplaint } from "../actions";
import { CustomerAvatar } from "./BrandAvatar";

function statusBadge(status: string | null) {
  const s = (status ?? "open").toLowerCase();
  const map: Record<string, { label: string; cls: string; dot: string }> = {
    open: {
      label: "Open",
      cls: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
      dot: "bg-rose-400",
    },
    awaiting_reply: {
      label: "Awaiting reply",
      cls: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
      dot: "bg-amber-400",
    },
    sent: {
      label: "Sent",
      cls: "bg-indigo-500/10 text-indigo-300 ring-indigo-500/30",
      dot: "bg-indigo-400",
    },
    pending: {
      label: "Pending",
      cls: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
      dot: "bg-amber-400",
    },
    closed: {
      label: "Closed",
      cls: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
      dot: "bg-emerald-400",
    },
  };
  const c = map[s] ?? {
    label: s.replace(/_/g, " "),
    cls: "bg-zinc-500/10 text-zinc-300 ring-zinc-500/20",
    dot: "bg-zinc-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ring-1 ${c.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

export function ComplaintDetail({
  open,
  complaint,
  slug,
  onClose,
  onResolved,
}: {
  open: boolean;
  complaint: Interaction | null;
  slug: string;
  onClose: () => void;
  onResolved: (id: string) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Reset error when target changes
  useEffect(() => {
    setError(null);
  }, [complaint?.id]);

  function handleResolve() {
    if (!complaint) return;
    setError(null);
    startTransition(async () => {
      const res = await resolveComplaint(complaint.id, slug);
      if (res.ok) onResolved(complaint.id);
      else setError(res.msg);
    });
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-md transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 h-screen w-full max-w-md sm:max-w-lg p-3 sm:p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="relative h-full overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-950/80 backdrop-blur-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
          {/* Sheen + ambient */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="pointer-events-none absolute -top-32 -right-24 h-64 w-64 rounded-full bg-rose-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl" />

          {complaint ? (
            <div className="relative flex h-full flex-col">
              {/* Header */}
              <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.05]">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-300/90">
                    Complaint detail
                  </p>
                  <h2 className="mt-0.5 text-[1.1rem] font-semibold tracking-tight text-white truncate">
                    {complaint.customer_name ?? "Unknown customer"}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </header>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                <div className="flex items-center gap-4">
                  <CustomerAvatar name={complaint.customer_name} tone="rose" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
                      {complaint.customer_name ?? "Unknown"}
                    </p>
                    <p className="text-xs text-zinc-500 font-mono">
                      {complaint.customer_phone ?? "—"}
                    </p>
                  </div>
                  <div className="ml-auto">
                    {statusBadge(complaint.conv_status)}
                  </div>
                </div>

                <DetailRow label="Phone">
                  <span className="font-mono">{complaint.customer_phone ?? "—"}</span>
                </DetailRow>
                {complaint.customer_area && (
                  <DetailRow label="Location">{complaint.customer_area}</DetailRow>
                )}
                <DetailRow label="Received">
                  {formatDateTime(complaint.created_at)}
                </DetailRow>

                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    Complaint
                  </p>
                  <div className="relative mt-2 rounded-xl border border-rose-500/15 bg-rose-500/[0.04] p-4">
                    <span className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r bg-gradient-to-b from-rose-500 to-pink-500" />
                    <p className="text-[14px] leading-relaxed text-zinc-200">
                      {complaint.complaint_text?.trim()
                        ? `“${complaint.complaint_text}”`
                        : "No complaint text on this interaction."}
                    </p>
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-300">{error}</p>
                )}
              </div>

              {/* Footer */}
              <footer className="px-6 py-5 border-t border-white/[0.05] bg-zinc-950/40">
                <button
                  onClick={handleResolve}
                  disabled={pending}
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-white/25 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-40 blur-xl group-hover:opacity-70 transition-opacity duration-500" />
                  <span className="relative inline-flex items-center gap-2">
                    {pending ? (
                      <>
                        <Spinner /> Resolving…
                      </>
                    ) : (
                      <>
                        <Check /> Mark as Resolved
                      </>
                    )}
                  </span>
                </button>
                <p className="mt-3 text-center text-[11px] text-zinc-500">
                  Updates <code className="font-mono text-zinc-400">conv_status</code> to <span className="text-emerald-300">closed</span> and moves this row to Resolved.
                </p>
              </footer>
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.04] pb-3">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
        {label}
      </span>
      <span className="text-sm text-zinc-200 text-right truncate">
        {children}
      </span>
    </div>
  );
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
