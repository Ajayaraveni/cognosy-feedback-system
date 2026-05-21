"use client";

import { useEffect, useState, useTransition } from "react";
import type { Interaction } from "../types";
import { formatDateTime } from "../utils";
import {
  moveToComplaints,
  reopenTicket,
  resolveComplaint,
  sendFollowup,
} from "../actions";
import { CustomerAvatar } from "./BrandAvatar";
import { useToast } from "./Toast";

type WorkflowAction =
  | "resolve"
  | "complaint"
  | "followup"
  | "reopen";

function statusBadge(status: string | null) {
  const s = (status ?? "").toLowerCase();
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
    label: s ? s.replace(/_/g, " ") : "Unknown",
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

export function InteractionDetail({
  open,
  interaction,
  slug,
  onClose,
  onStatusChange,
}: {
  open: boolean;
  interaction: Interaction | null;
  slug: string;
  onClose: () => void;
  onStatusChange: (id: string, nextStatus: string) => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [activeAction, setActiveAction] = useState<WorkflowAction | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!interaction) {
    return (
      <Shell open={open} onClose={onClose}>
        {null}
      </Shell>
    );
  }

  const status = (interaction.conv_status ?? "").toLowerCase();
  const hasComplaintText =
    !!interaction.complaint_text && interaction.complaint_text.trim().length > 0;
  const isClosed = status.includes("closed");
  const isAwaiting = status === "awaiting_reply" || status === "pending";

  function run(
    action: WorkflowAction,
    fn: () => Promise<{ ok: boolean; msg: string }>,
    optimisticStatus?: string
  ) {
    if (!interaction) return;
    const id = interaction.id;
    const prev = interaction.conv_status ?? "";

    setActiveAction(action);
    if (optimisticStatus) onStatusChange(id, optimisticStatus);

    startTransition(async () => {
      const res = await fn();
      setActiveAction(null);
      if (res.ok) {
        toast.show("success", res.msg);
      } else {
        // rollback
        if (optimisticStatus) onStatusChange(id, prev);
        toast.show("error", res.msg);
      }
    });
  }

  return (
    <Shell open={open} onClose={onClose}>
      <div className="relative flex h-full flex-col">
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.05]">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-300/90">
              Interaction detail
            </p>
            <h2 className="mt-0.5 text-[1.1rem] font-semibold tracking-tight text-white truncate">
              {interaction.customer_name ?? "Unknown customer"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            aria-label="Close"
          >
            <X />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="flex items-center gap-4">
            <CustomerAvatar name={interaction.customer_name} tone="indigo" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
                {interaction.customer_name ?? "Unknown"}
              </p>
              <p className="text-xs text-zinc-500 font-mono">
                {interaction.customer_phone ?? "—"}
              </p>
            </div>
            <div className="ml-auto">{statusBadge(interaction.conv_status)}</div>
          </div>

          <DetailRow label="Phone">
            <span className="font-mono">{interaction.customer_phone ?? "—"}</span>
          </DetailRow>
          {interaction.customer_area && (
            <DetailRow label="Location">{interaction.customer_area}</DetailRow>
          )}
          <DetailRow label="Visit / Created">
            {formatDateTime(interaction.created_at)}
          </DetailRow>
          <DetailRow label="Current status">
            {statusBadge(interaction.conv_status)}
          </DetailRow>

          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Complaint text
            </p>
            <div className="relative mt-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-[14px] leading-relaxed text-zinc-200">
                {hasComplaintText ? (
                  <>&ldquo;{interaction.complaint_text}&rdquo;</>
                ) : (
                  <span className="text-zinc-500">
                    No complaint text on this interaction yet.
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <footer className="px-6 py-5 border-t border-white/[0.05] bg-zinc-950/40 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <ActionBtn
              tone="emerald"
              label="Mark Resolved"
              busy={pending && activeAction === "resolve"}
              disabled={pending || isClosed || isAwaiting}
              title={
                isAwaiting
                  ? "Customer hasn't replied yet — nothing to resolve"
                  : undefined
              }
              onClick={() =>
                run(
                  "resolve",
                  () => resolveComplaint(interaction.id, slug),
                  "closed"
                )
              }
            />
            <ActionBtn
              tone="rose"
              label="Move to Complaints"
              busy={pending && activeAction === "complaint"}
              disabled={pending || !hasComplaintText || status === "open"}
              title={
                !hasComplaintText
                  ? "Cannot move: no complaint text on this row"
                  : undefined
              }
              onClick={() =>
                run(
                  "complaint",
                  () => moveToComplaints(interaction.id, slug),
                  "open"
                )
              }
            />
            <ActionBtn
              tone="indigo"
              label="Send Follow-up"
              busy={pending && activeAction === "followup"}
              disabled={pending}
              onClick={() =>
                run(
                  "followup",
                  () => sendFollowup(interaction.id, slug),
                  "sent"
                )
              }
            />
            <ActionBtn
              tone="amber"
              label="Reopen Ticket"
              busy={pending && activeAction === "reopen"}
              disabled={pending || isAwaiting}
              onClick={() =>
                run(
                  "reopen",
                  () => reopenTicket(interaction.id, slug),
                  "awaiting_reply"
                )
              }
            />
          </div>
          <p className="text-center text-[11px] text-zinc-500">
            Writes <code className="font-mono text-zinc-400">conv_status</code>{" "}
            to Supabase. Dashboard updates instantly.
          </p>
        </footer>
      </div>
    </Shell>
  );
}

function Shell({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <div
        onClick={onClose}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-md transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 h-screen w-full max-w-md sm:max-w-lg p-3 sm:p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="relative h-full overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-950/80 backdrop-blur-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="pointer-events-none absolute -top-32 -right-24 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />
          {children}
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

function ActionBtn({
  tone,
  label,
  onClick,
  disabled,
  busy,
  title,
}: {
  tone: "emerald" | "rose" | "indigo" | "amber";
  label: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  title?: string;
}) {
  const tones = {
    emerald: "from-emerald-600 via-teal-600 to-emerald-600",
    rose: "from-rose-600 via-pink-600 to-rose-600",
    indigo: "from-indigo-600 via-violet-600 to-blue-600",
    amber: "from-amber-600 via-orange-600 to-amber-600",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-[12.5px] font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={`absolute inset-0 bg-gradient-to-r ${tones[tone]} transition-transform duration-300 group-hover:scale-105 group-disabled:!scale-100`}
      />
      <span
        className={`absolute -inset-0.5 rounded-xl bg-gradient-to-r ${tones[tone]} opacity-30 blur-md group-hover:opacity-60 group-disabled:!opacity-0 transition-opacity duration-300`}
      />
      <span className="relative inline-flex items-center gap-2">
        {busy ? <Spinner /> : null}
        {label}
      </span>
    </button>
  );
}

function X() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
function Spinner() {
  return (
    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
