"use client";

import { useEffect, useState, useTransition } from "react";
import { addToQueue, sendFeedback } from "./actions";
import { CognosyFooter } from "../components/CognosyFooter";

export type QueueItem = {
  id: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_area: string | null;
  conv_status: string | null;
  created_at: string;
};

type StatusKind = "pending" | "sent" | "completed";

function classifyStatus(raw: string | null): StatusKind {
  const s = (raw ?? "").toLowerCase();
  if (s === "awaiting_reply" || s === "pending" || s === "queued") return "pending";
  if (s.includes("closed") || s === "completed" || s === "resolved") return "completed";
  return "sent";
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "C";
}

// Renders an empty placeholder on the server and the client's first render,
// then swaps to the local-time HH:mm after mount. Avoids hydration mismatch
// caused by server/client locale or timezone differences.
function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState("--:--");
  useEffect(() => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
      setText("—");
      return;
    }
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    setText(`${hh}:${mm}`);
  }, [iso]);
  return (
    <span suppressHydrationWarning className="tabular-nums">
      {text}
    </span>
  );
}

export function IntakeExperience({
  slug,
  businessName,
  clientId,
  initialQueue,
}: {
  slug: string;
  businessName: string;
  clientId: string;
  initialQueue: QueueItem[];
}) {
  const [queue, setQueue] = useState<QueueItem[]>(initialQueue);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error"; msg: string } | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  function showToast(kind: "success" | "error", msg: string) {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const input = {
      customer_name: String(fd.get("customer_name") ?? ""),
      customer_phone: String(fd.get("customer_phone") ?? ""),
      customer_area: String(fd.get("customer_area") ?? ""),
    };

    // Optimistic insert
    const tempId = `temp-${Date.now()}`;
    const optimistic: QueueItem = {
      id: tempId,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_area: input.customer_area,
      conv_status: "awaiting_reply",
      created_at: new Date().toISOString(),
    };
    setQueue((q) => [optimistic, ...q]);

    const res = await addToQueue(clientId, slug, input);
    setSubmitting(false);

    if (res.ok) {
      // Swap the optimistic row for the real one so Send Feedback has a real id.
      setQueue((q) => q.map((i) => (i.id === tempId ? res.data : i)));
      form.reset();
      showToast("success", "Added to queue");
    } else {
      setQueue((q) => q.filter((i) => i.id !== tempId));
      showToast("error", res.msg);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070711] text-zinc-100">
      <Aurora />

      <div className="relative mx-auto flex max-w-7xl flex-col px-4 sm:px-8 py-8 sm:py-10">
        {/* Top brand */}
        <header className="flex flex-col items-center text-center animate-fadeIn">
          <BrandMark name={businessName} />
          <h1 className="mt-4 text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-white">
            {businessName}
          </h1>
          <p className="mt-1 text-[12px] uppercase tracking-[0.18em] text-zinc-500">
            Customer Experience Automation
          </p>
        </header>

        <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* LEFT — intake form */}
          <section className="animate-fadeIn">
            <FrameCard
              eyebrow="Receptionist"
              title="Add a customer"
              subtitle="They&rsquo;ll join today&rsquo;s queue. Send the feedback request when you&rsquo;re ready."
            >
              <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
                <Field
                  label="Customer name"
                  name="customer_name"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  focused={focused === "customer_name"}
                  onFocus={() => setFocused("customer_name")}
                  onBlur={() => setFocused(null)}
                  required
                />
                <Field
                  label="Phone number"
                  name="customer_phone"
                  placeholder="+1 555 000 1234"
                  type="tel"
                  autoComplete="tel"
                  mono
                  focused={focused === "customer_phone"}
                  onFocus={() => setFocused("customer_phone")}
                  onBlur={() => setFocused(null)}
                  required
                />
                <Field
                  label="Area / Location"
                  name="customer_area"
                  placeholder="Downtown, NYC"
                  autoComplete="address-level2"
                  focused={focused === "customer_area"}
                  onFocus={() => setFocused("customer_area")}
                  onBlur={() => setFocused(null)}
                  required
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="group relative mt-1 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-white/25 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 opacity-40 blur-xl group-hover:opacity-70 transition-opacity duration-500" />
                  <span className="relative inline-flex items-center gap-2">
                    {submitting ? (
                      <>
                        <Spinner /> Adding…
                      </>
                    ) : (
                      <>
                        Add to Queue
                        <ArrowRight />
                      </>
                    )}
                  </span>
                </button>

                <p className="text-center text-[11px] text-zinc-600">
                  Automation only runs after you press <span className="text-zinc-400">Send Feedback</span>.
                </p>
              </form>
            </FrameCard>
          </section>

          {/* RIGHT — live queue */}
          <section className="animate-fadeIn">
            <FrameCard
              eyebrow="Live"
              title="Today&rsquo;s queue"
              subtitle={`${queue.length} customer${queue.length === 1 ? "" : "s"} added today`}
              accentTrailing={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  Live
                </span>
              }
            >
              {queue.length === 0 ? (
                <EmptyQueue />
              ) : (
                <ul className="max-h-[34rem] overflow-y-auto divide-y divide-white/[0.04]">
                  {queue.map((item) => (
                    <QueueRow
                      key={item.id}
                      item={item}
                      slug={slug}
                      onToast={showToast}
                      onStatusChange={(id, status) =>
                        setQueue((q) =>
                          q.map((i) => (i.id === id ? { ...i, conv_status: status } : i))
                        )
                      }
                    />
                  ))}
                </ul>
              )}
            </FrameCard>
          </section>
        </div>

        <CognosyFooter variant="dark" className="mt-10 sm:mt-14" />
      </div>

      {/* Toast */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4 transition-all duration-500 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        {toast && (
          <div
            className={`pointer-events-auto relative overflow-hidden rounded-2xl border backdrop-blur-2xl px-5 py-3.5 ${
              toast.kind === "success"
                ? "border-emerald-500/20 bg-zinc-950/80 shadow-[0_20px_60px_-10px_rgba(16,185,129,0.4)]"
                : "border-rose-500/20 bg-zinc-950/80 shadow-[0_20px_60px_-10px_rgba(244,63,94,0.4)]"
            }`}
          >
            <div className="relative flex items-center gap-3">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${
                  toast.kind === "success"
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600"
                    : "bg-gradient-to-br from-rose-500 to-pink-600"
                }`}
              >
                {toast.kind === "success" ? <Check /> : <X />}
              </span>
              <p className="text-sm font-semibold text-white tracking-tight">{toast.msg}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QueueRow({
  item,
  slug,
  onToast,
  onStatusChange,
}: {
  item: QueueItem;
  slug: string;
  onToast: (kind: "success" | "error", msg: string) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  const [pending, startTransition] = useTransition();
  const isTemp = item.id.startsWith("temp-");
  const status = classifyStatus(item.conv_status);

  function onSend() {
    startTransition(async () => {
      const res = await sendFeedback(item.id, slug);
      if (res.ok) {
        onStatusChange(item.id, "sent");
        onToast("success", res.msg);
      } else {
        onToast("error", res.msg);
      }
    });
  }

  return (
    <li className="group relative flex items-center gap-4 p-4 sm:p-5 transition-colors duration-300 hover:bg-white/[0.02]">
      <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <CustomerAvatar name={item.customer_name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-zinc-100 tracking-tight truncate">
            {item.customer_name ?? "Unknown"}
          </p>
          <StatusBadge kind={status} />
        </div>
        <p className="mt-0.5 text-xs text-zinc-500">
          <span className="font-mono">{item.customer_phone ?? "—"}</span>
          {item.customer_area ? <span className="text-zinc-600"> · {item.customer_area}</span> : null}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <span className="text-[10px] uppercase tracking-[0.12em] text-zinc-600">
          <LocalTime iso={item.created_at} />
        </span>
        {status === "pending" ? (
          <button
            onClick={onSend}
            disabled={pending || isTemp}
            className="group/btn relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg px-3 py-1.5 text-[11.5px] font-semibold text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 transition-transform duration-300 group-hover/btn:scale-105" />
            <span className="absolute -inset-0.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 opacity-40 blur-md group-hover/btn:opacity-70 transition-opacity duration-300" />
            <span className="relative inline-flex items-center gap-1.5">
              {pending || isTemp ? (
                <>
                  <Spinner small /> {isTemp ? "Saving" : "Sending"}
                </>
              ) : (
                <>
                  Send Feedback
                  <ArrowRight />
                </>
              )}
            </span>
          </button>
        ) : (
          <span className="text-[10.5px] text-zinc-500">
            {status === "sent" ? "Awaiting reply" : "Conversation closed"}
          </span>
        )}
      </div>
    </li>
  );
}

function StatusBadge({ kind }: { kind: StatusKind }) {
  const map: Record<StatusKind, { label: string; cls: string; dot: string }> = {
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
    completed: {
      label: "Completed",
      cls: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
      dot: "bg-emerald-400",
    },
  };
  const c = map[kind];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ring-1 ${c.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

function EmptyQueue() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-transparent blur-xl" />
        <div className="relative h-14 w-14 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.02] backdrop-blur-xl flex items-center justify-center text-zinc-300">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>
      </div>
      <h4 className="text-sm font-semibold tracking-tight text-zinc-100">
        Queue is empty
      </h4>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-500 max-w-xs">
        Customers you add today will appear here. Hit <span className="text-zinc-300">Send Feedback</span> when you&rsquo;re ready to trigger automation.
      </p>
    </div>
  );
}

function FrameCard({
  eyebrow,
  title,
  subtitle,
  accentTrailing,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  accentTrailing?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="group/card relative h-full">
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-white/[0.1] via-white/[0.03] to-transparent" />
      <div className="relative h-full overflow-hidden rounded-2xl border border-white/[0.05] bg-zinc-950/70 backdrop-blur-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <header className="flex items-start justify-between gap-4 px-6 sm:px-7 py-5 border-b border-white/[0.05]">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-300/90">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-0.5 text-[1.05rem] font-semibold tracking-tight text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12.5px] text-zinc-500 mt-1 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {accentTrailing}
        </header>
        <div>{children}</div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  autoComplete,
  required,
  mono,
  focused,
  onFocus,
  onBlur,
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  mono?: boolean;
  focused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  return (
    <label className="block group">
      <span
        className={`text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
          focused ? "text-indigo-300" : "text-zinc-400"
        }`}
      >
        {label}
      </span>
      <div className="relative mt-2">
        <div
          className={`absolute -inset-px rounded-xl bg-gradient-to-r from-indigo-500/40 via-violet-500/40 to-blue-500/40 transition-opacity duration-300 ${
            focused ? "opacity-100" : "opacity-0"
          } blur-[2px]`}
        />
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          onFocus={onFocus}
          onBlur={onBlur}
          className={`relative w-full rounded-xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl px-4 py-3 text-[14.5px] text-zinc-100 placeholder:text-zinc-600 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] outline-none transition-all duration-300 hover:bg-white/[0.04] focus:border-indigo-400/50 focus:bg-white/[0.04] ${
            mono ? "font-mono tracking-tight" : ""
          }`}
        />
      </div>
    </label>
  );
}

function BrandMark({ name }: { name: string }) {
  return (
    <div className="relative h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 flex items-center justify-center font-semibold text-white shadow-[0_20px_50px_-12px_rgba(99,102,241,0.7)] overflow-hidden ring-2 ring-white/10">
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_55%)]" />
      <span className="relative text-base tracking-tight">{initials(name)}</span>
    </div>
  );
}

function CustomerAvatar({ name }: { name: string | null }) {
  return (
    <div className="relative h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 text-white text-xs font-semibold flex items-center justify-center shadow-[0_6px_18px_-6px_rgba(99,102,241,0.55)] overflow-hidden">
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="relative">{initials(name || "?")}</span>
    </div>
  );
}

function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      <div
        className="absolute -top-40 -left-40 h-[34rem] w-[34rem] rounded-full bg-indigo-600/25 blur-[120px]"
        style={{ animation: "auroraDrift 18s ease-in-out infinite" }}
      />
      <div
        className="absolute top-1/4 -right-48 h-[38rem] w-[38rem] rounded-full bg-violet-600/20 blur-[120px]"
        style={{ animation: "auroraDrift 22s ease-in-out infinite reverse" }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-blue-600/18 blur-[120px]"
        style={{ animation: "auroraDrift 26s ease-in-out infinite" }}
      />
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
function X() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
function ArrowRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
function Spinner({ small }: { small?: boolean }) {
  const cls = small ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <svg className={`${cls} animate-spin`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
