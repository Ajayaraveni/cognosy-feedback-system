"use client";

import { useState, useTransition } from "react";
import type { Client } from "../types";
import { updateClientSettings } from "../actions";

export function SettingsPanel({ client }: { client: Client }) {
  const [form, setForm] = useState({
    business_name: client.business_name ?? "",
    owner_phone: client.owner_phone ?? "",
    review_link: client.review_link ?? "",
  });
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<null | { ok: boolean; msg: string }>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    startTransition(async () => {
      const res = await updateClientSettings(client.id, {
        business_name: form.business_name,
        owner_phone: form.owner_phone,
        review_link: form.review_link,
      });
      setStatus(res);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 p-6 sm:p-7">
      <Field label="Business name">
        <input
          value={form.business_name}
          onChange={(e) => update("business_name", e.target.value)}
          className={inputCls}
          required
        />
      </Field>
      <Field label="Owner phone">
        <input
          value={form.owner_phone}
          onChange={(e) => update("owner_phone", e.target.value)}
          placeholder="+1 555 000 1234"
          className={`${inputCls} font-mono`}
        />
      </Field>
      <Field
        label="Review link"
        hint="Google / Yelp / Trustpilot URL sent to happy customers."
      >
        <input
          type="url"
          value={form.review_link}
          onChange={(e) => update("review_link", e.target.value)}
          placeholder="https://g.page/r/..."
          className={inputCls}
        />
      </Field>

      <div className="flex items-center gap-4 pt-3 border-t border-white/[0.06]">
        <button
          type="submit"
          disabled={pending}
          className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 transition-transform duration-500 group-hover:scale-110" />
          <span className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-white/20 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 opacity-40 blur-lg group-hover:opacity-70 transition-opacity duration-500" />
          <span className="relative inline-flex items-center gap-2">
            {pending ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                Save changes
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </>
            )}
          </span>
        </button>
        {status && (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-opacity ${
              status.ok ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status.ok ? "bg-emerald-400" : "bg-rose-400"
              }`}
            />
            {status.msg}
          </span>
        )}
      </div>
    </form>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] outline-none transition-all duration-300 hover:bg-white/[0.04] focus:border-indigo-400/50 focus:bg-white/[0.04] focus:ring-4 focus:ring-indigo-500/15";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
        {label}
      </span>
      <div className="mt-2">{children}</div>
      {hint && (
        <p className="mt-2 text-[11px] text-zinc-500 leading-relaxed">{hint}</p>
      )}
    </label>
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
