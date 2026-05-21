"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Sidebar, type SectionId } from "./components/Sidebar";
import { StatCard } from "./components/StatCard";
import { ComplaintsFeed } from "./components/ComplaintsFeed";
import { ResolvedFeed } from "./components/ResolvedFeed";
import { ReceptionQueue } from "./components/ReceptionQueue";
import { SettingsPanel } from "./components/SettingsPanel";
import { BrandAvatar } from "./components/BrandAvatar";
import { ComplaintDetail } from "./components/ComplaintDetail";
import { InteractionDetail } from "./components/InteractionDetail";
import { FilterBar, type StatusFilter } from "./components/FilterBar";
import { ToastProvider } from "./components/Toast";
import type { Client, Interaction } from "./types";
import { dedupeInteractions, isComplaint, isPending, isResolved } from "./utils";
import { useRealtimeInteractions } from "./useRealtimeInteractions";
import { CognosyFooter } from "../../components/CognosyFooter";

function DashboardInner({
  client,
  interactions: initialInteractions,
}: {
  client: Client;
  interactions: Interaction[];
}) {
  const [section, setSection] = useState<SectionId>("overview");
  const [navOpen, setNavOpen] = useState(false);

  // Live row store — seeded from server, mutated by realtime + optimistic actions.
  const [rows, setRows] = useState<Interaction[]>(initialInteractions);
  useEffect(() => {
    setRows(initialInteractions);
  }, [initialInteractions]);

  // Realtime subscription scoped to this client. INSERT/UPDATE/DELETE merge in.
  useRealtimeInteractions(client.id, {
    onInsert: (row) =>
      setRows((r) => (r.some((x) => x.id === row.id) ? r : [row, ...r])),
    onUpdate: (row) =>
      setRows((r) => r.map((x) => (x.id === row.id ? { ...x, ...row } : x))),
    onDelete: (id) => setRows((r) => r.filter((x) => x.id !== id)),
  });

  // Optimistic status override map — applied on top of `rows` so action-triggered
  // changes show instantly even before the realtime UPDATE arrives.
  const [statusOverrides, setStatusOverrides] = useState<Record<string, string>>({});

  const applyStatus = useCallback((id: string, status: string) => {
    setStatusOverrides((m) => ({ ...m, [id]: status }));
  }, []);

  // Drawers
  const [openComplaint, setOpenComplaint] = useState<Interaction | null>(null);
  const [openInteraction, setOpenInteraction] = useState<Interaction | null>(null);

  // Filters (per-section state — simple and explicit)
  const [queueQuery, setQueueQuery] = useState("");
  const [queueStatus, setQueueStatus] = useState<StatusFilter>("all");
  const [complaintsQuery, setComplaintsQuery] = useState("");
  const [complaintsStatus, setComplaintsStatus] = useState<StatusFilter>("all");
  const [resolvedQuery, setResolvedQuery] = useState("");

  const { complaints, resolved, queue, stats, lookup } = useMemo(() => {
    // 1. Apply optimistic overrides.
    const withOverrides = rows.map((i) =>
      statusOverrides[i.id]
        ? { ...i, conv_status: statusOverrides[i.id] }
        : i
    );
    // 2. Dedup by (client_id, customer_phone) — collapses n8n-created duplicates.
    const deduped = dedupeInteractions(withOverrides);
    // 3. Classify mutually-exclusively: resolved wins over open complaint.
    const resolved = deduped.filter(isResolved);
    const complaints = deduped.filter((i) => isComplaint(i) && !isResolved(i));
    const queue = deduped.filter(isPending);
    const lookup = new Map(deduped.map((d) => [d.id, d]));
    return {
      complaints,
      resolved,
      queue,
      lookup,
      stats: {
        total: deduped.length,
        resolved: resolved.length,
        complaints: complaints.length,
        pending: queue.length,
      },
    };
  }, [rows, statusOverrides]);

  // Keep open drawers in sync with the latest row data.
  useEffect(() => {
    if (openComplaint) {
      const fresh = lookup.get(openComplaint.id);
      if (fresh && fresh !== openComplaint) setOpenComplaint(fresh);
    }
    if (openInteraction) {
      const fresh = lookup.get(openInteraction.id);
      if (fresh && fresh !== openInteraction) setOpenInteraction(fresh);
    }
  }, [lookup, openComplaint, openInteraction]);

  function handleResolved(id: string) {
    applyStatus(id, "closed");
    setOpenComplaint(null);
  }

  const sectionMeta: Record<
    SectionId,
    { title: string; subtitle: string }
  > = {
    overview: {
      title: "Overview",
      subtitle: "Real-time intelligence across every customer interaction.",
    },
    complaints: {
      title: "Complaints",
      subtitle: "Negative feedback flagged by the AI for follow-up.",
    },
    resolved: {
      title: "Resolved Conversations",
      subtitle: "Closed loops — your team or AI brought these to completion.",
    },
    queue: {
      title: "Reception Queue",
      subtitle: "Customers actively awaiting an AI-driven reply.",
    },
    settings: {
      title: "Settings",
      subtitle: "Configure your business profile and review destinations.",
    },
  };

  return (
    <div className="relative min-h-screen bg-[#070711] text-zinc-100">
      <Aurora />

      <div className="relative flex">
        <Sidebar
          active={section}
          onSelect={setSection}
          businessName={client.business_name}
          open={navOpen}
          onClose={() => setNavOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-20 border-b border-white/[0.05] bg-[#070711]/70 backdrop-blur-2xl">
            <div className="flex items-center gap-4 px-4 sm:px-8 py-4">
              <button
                onClick={() => setNavOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-xl text-zinc-300 hover:bg-white/[0.06] transition-colors"
                aria-label="Open navigation"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>

              <div className="lg:hidden">
                <BrandAvatar name={client.business_name} size="sm" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                  {client.business_name}
                </p>
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  {sectionMeta[section].title}
                </h1>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  Live
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-8 py-7 sm:py-10">
            {/* Section header */}
            <div key={`hdr-${section}`} className="mb-7 sm:mb-9 animate-fadeIn">
              <h2 className="text-[1.6rem] sm:text-3xl font-semibold tracking-tight text-white text-balance">
                {sectionMeta[section].title}
              </h2>
              <p className="mt-1.5 text-sm text-zinc-500 max-w-2xl">
                {sectionMeta[section].subtitle}
              </p>
            </div>

            <div
              key={`body-${section}`}
              className="space-y-7 sm:space-y-8 animate-fadeIn"
            >
              {section === "overview" && (
                <>
                  <StatsGrid stats={stats} />
                  <div className="grid gap-6 xl:grid-cols-2">
                    <Card
                      title="Recent Complaints"
                      eyebrow="Needs attention"
                      action={{
                        label: "View all",
                        onClick: () => setSection("complaints"),
                      }}
                    >
                      <ComplaintsFeed items={complaints.slice(0, 5)} onSelect={setOpenComplaint} />
                    </Card>
                    <Card
                      title="Resolved Conversations"
                      eyebrow="Closed loop"
                      action={{
                        label: "View all",
                        onClick: () => setSection("resolved"),
                      }}
                    >
                      <ResolvedFeed items={resolved.slice(0, 5)} />
                    </Card>
                  </div>
                  <Card
                    title="Reception Queue"
                    eyebrow="Awaiting reply"
                    action={{
                      label: "View all",
                      onClick: () => setSection("queue"),
                    }}
                  >
                    <ReceptionQueue items={queue.slice(0, 5)} onSelect={setOpenInteraction} />
                  </Card>
                </>
              )}

              {section === "complaints" && (() => {
                const filtered = filterInteractions(complaints, complaintsQuery, complaintsStatus);
                return (
                  <Card
                    title={`${filtered.length} of ${complaints.length} complaint${
                      complaints.length === 1 ? "" : "s"
                    }`}
                    eyebrow="Needs attention"
                  >
                    <FilterBar
                      query={complaintsQuery}
                      onQuery={setComplaintsQuery}
                      status={complaintsStatus}
                      onStatus={setComplaintsStatus}
                    />
                    <ComplaintsFeed items={filtered} onSelect={setOpenComplaint} />
                  </Card>
                );
              })()}

              {section === "resolved" && (() => {
                const filtered = filterInteractions(resolved, resolvedQuery, "all");
                return (
                  <Card
                    title={`${filtered.length} of ${resolved.length} resolved conversation${
                      resolved.length === 1 ? "" : "s"
                    }`}
                    eyebrow="Closed"
                  >
                    <FilterBar
                      query={resolvedQuery}
                      onQuery={setResolvedQuery}
                      status="all"
                      onStatus={() => {}}
                      showStatusFilter={false}
                    />
                    <ResolvedFeed items={filtered} />
                  </Card>
                );
              })()}

              {section === "queue" && (() => {
                const filtered = filterInteractions(queue, queueQuery, queueStatus);
                return (
                  <Card
                    title={`${filtered.length} of ${queue.length} customer${
                      queue.length === 1 ? "" : "s"
                    } in queue`}
                    eyebrow="Live operational inbox"
                  >
                    <FilterBar
                      query={queueQuery}
                      onQuery={setQueueQuery}
                      status={queueStatus}
                      onStatus={setQueueStatus}
                    />
                    <ReceptionQueue items={filtered} onSelect={setOpenInteraction} />
                  </Card>
                );
              })()}

              {section === "settings" && (
                <Card
                  title="Business settings"
                  eyebrow="Workspace"
                  subtitle="Saved directly to your Supabase clients table."
                >
                  <SettingsPanel client={client} />
                </Card>
              )}

              <CognosyFooter className="mt-10 sm:mt-14" />
            </div>
          </main>
        </div>
      </div>

      <ComplaintDetail
        open={openComplaint !== null}
        complaint={openComplaint}
        slug={client.slug}
        onClose={() => setOpenComplaint(null)}
        onResolved={handleResolved}
      />

      <InteractionDetail
        open={openInteraction !== null}
        interaction={openInteraction}
        slug={client.slug}
        onClose={() => setOpenInteraction(null)}
        onStatusChange={applyStatus}
      />
    </div>
  );
}

function filterInteractions(
  items: Interaction[],
  query: string,
  status: StatusFilter
): Interaction[] {
  const q = query.trim().toLowerCase();
  return items.filter((i) => {
    if (status !== "all") {
      const s = (i.conv_status ?? "").toLowerCase();
      if (s !== status) return false;
    }
    if (!q) return true;
    return (
      (i.customer_name ?? "").toLowerCase().includes(q) ||
      (i.customer_phone ?? "").toLowerCase().includes(q) ||
      (i.customer_area ?? "").toLowerCase().includes(q)
    );
  });
}

export function DashboardClient(props: {
  client: Client;
  interactions: Interaction[];
}) {
  return (
    <ToastProvider>
      <DashboardInner {...props} />
    </ToastProvider>
  );
}

function StatsGrid({
  stats,
}: {
  stats: {
    total: number;
    resolved: number;
    complaints: number;
    pending: number;
  };
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      <StatCard
        label="Total Customers"
        value={stats.total}
        tone="indigo"
        hint="All interactions tracked"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        }
      />
      <StatCard
        label="Resolved"
        value={stats.resolved}
        tone="emerald"
        hint="Closed conversations"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        }
      />
      <StatCard
        label="Complaints"
        value={stats.complaints}
        tone="rose"
        hint="Issues to follow up"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        }
      />
      <StatCard
        label="Pending"
        value={stats.pending}
        tone="amber"
        hint="Awaiting AI reply"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        }
      />
    </div>
  );
}

function Card({
  title,
  subtitle,
  eyebrow,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  action?: { label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  return (
    <section className="group/card relative">
      {/* Gradient border halo */}
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent opacity-100 transition-opacity duration-500" />
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.05] bg-zinc-950/60 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]">
        <header className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-white/[0.05]">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-300/80">
                {eyebrow}
              </p>
            )}
            <h3 className="mt-0.5 text-[15px] font-semibold tracking-tight text-white truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>
            )}
          </div>
          {action && (
            <button
              onClick={action.onClick}
              className="group/btn inline-flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[11.5px] font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.1] transition-all duration-300"
            >
              {action.label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover/btn:translate-x-0.5">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          )}
        </header>
        <div>{children}</div>
      </div>
    </section>
  );
}

function Aurora() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Vignette grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      {/* Aurora blobs */}
      <div
        className="absolute -top-40 -left-40 h-[34rem] w-[34rem] rounded-full bg-indigo-600/25 blur-[120px]"
        style={{ animation: "auroraDrift 18s ease-in-out infinite" }}
      />
      <div
        className="absolute top-1/3 -right-48 h-[38rem] w-[38rem] rounded-full bg-violet-600/20 blur-[120px]"
        style={{ animation: "auroraDrift 22s ease-in-out infinite reverse" }}
      />
      <div
        className="absolute bottom-0 left-1/4 h-[28rem] w-[28rem] rounded-full bg-blue-600/15 blur-[120px]"
        style={{ animation: "auroraDrift 26s ease-in-out infinite" }}
      />
    </div>
  );
}
