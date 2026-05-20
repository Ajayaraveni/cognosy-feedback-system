"use client";

import type { ReactNode } from "react";
import { BrandAvatar } from "./BrandAvatar";

export type SectionId =
  | "overview"
  | "complaints"
  | "resolved"
  | "queue"
  | "settings";

const items: { id: SectionId; label: string; icon: ReactNode }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    id: "complaints",
    label: "Complaints",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    id: "resolved",
    label: "Resolved",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
  },
  {
    id: "queue",
    label: "Reception Queue",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

export function Sidebar({
  active,
  onSelect,
  businessName,
  logoUrl,
  open,
  onClose,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
  businessName: string;
  logoUrl?: string | null;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-md lg:hidden animate-fadeInSlow"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[18rem] shrink-0 p-3 lg:p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="relative h-full overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-950/70 backdrop-blur-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
          {/* Top sheen */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          {/* Ambient blob */}
          <div className="pointer-events-none absolute -top-20 -left-20 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative flex h-full flex-col p-5">
            {/* Brand */}
            <div className="flex items-center gap-3 pb-6">
              <BrandAvatar name={businessName} logoUrl={logoUrl} size="md" ring />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate tracking-tight">
                  {businessName}
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  Feedback OS
                </p>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mb-4" />

            <nav className="flex-1 space-y-1.5">
              {items.map((it) => {
                const isActive = active === it.id;
                return (
                  <button
                    key={it.id}
                    onClick={() => {
                      onSelect(it.id);
                      onClose();
                    }}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-300 ${
                      isActive
                        ? "text-white"
                        : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {isActive && (
                      <>
                        <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/20 via-violet-500/15 to-transparent" />
                        <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-gradient-to-b from-indigo-400 to-violet-500 shadow-[0_0_12px_rgba(99,102,241,0.7)]" />
                      </>
                    )}
                    <span
                      className={`relative flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-br from-indigo-500/30 to-violet-500/20 text-white shadow-[0_0_18px_-4px_rgba(99,102,241,0.6)]"
                          : "text-zinc-500 group-hover:text-zinc-200"
                      }`}
                    >
                      {it.icon}
                    </span>
                    <span className="relative tracking-tight">{it.label}</span>
                    {isActive && (
                      <span className="relative ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.9)]" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-indigo-500/[0.08] via-violet-500/[0.05] to-transparent p-4">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-300">
                  AI Online
                </p>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
                Automation is processing customer feedback in real time.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
