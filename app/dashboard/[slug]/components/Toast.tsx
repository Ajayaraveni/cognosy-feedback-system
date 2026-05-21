"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastKind = "success" | "error" | "info";
type Toast = { id: string; kind: ToastKind; msg: string };

const ToastCtx = createContext<{
  show: (kind: ToastKind, msg: string) => void;
} | null>(null);

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    const handle = timers.current.get(id);
    if (handle) window.clearTimeout(handle);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (kind: ToastKind, msg: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((t) => [...t, { id, kind, msg }]);
      const handle = window.setTimeout(() => dismiss(id), 3400);
      timers.current.set(id, handle);
    },
    [dismiss]
  );

  useEffect(() => {
    return () => {
      timers.current.forEach((h) => window.clearTimeout(h));
      timers.current.clear();
    };
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const styles: Record<ToastKind, { border: string; glow: string; bg: string }> = {
    success: {
      border: "border-emerald-500/25",
      glow: "shadow-[0_20px_60px_-10px_rgba(16,185,129,0.45)]",
      bg: "from-emerald-500 to-teal-600",
    },
    error: {
      border: "border-rose-500/25",
      glow: "shadow-[0_20px_60px_-10px_rgba(244,63,94,0.45)]",
      bg: "from-rose-500 to-pink-600",
    },
    info: {
      border: "border-indigo-500/25",
      glow: "shadow-[0_20px_60px_-10px_rgba(99,102,241,0.45)]",
      bg: "from-indigo-500 to-violet-600",
    },
  };
  const s = styles[toast.kind];
  return (
    <div
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border backdrop-blur-2xl bg-zinc-950/85 px-5 py-3.5 ${s.border} ${s.glow} animate-fadeIn`}
    >
      <div className="relative flex items-center gap-3">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-white ${s.bg}`}
        >
          {toast.kind === "success" ? (
            <Check />
          ) : toast.kind === "error" ? (
            <X />
          ) : (
            <Info />
          )}
        </span>
        <p className="text-sm font-medium text-white tracking-tight">
          {toast.msg}
        </p>
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05] transition-colors"
        >
          <X small />
        </button>
      </div>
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
function X({ small }: { small?: boolean }) {
  const s = small ? 12 : 14;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
function Info() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}
