import type { Interaction } from "./types";

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diffMs = Date.now() - then;
  const s = Math.floor(diffMs / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isComplaint(i: Interaction): boolean {
  return i.complaint_text != null && i.complaint_text.trim().length > 0;
}

export function isPending(i: Interaction): boolean {
  return (i.conv_status ?? "").toLowerCase() === "awaiting_reply";
}

export function isResolved(i: Interaction): boolean {
  return (i.conv_status ?? "").toLowerCase().includes("closed");
}

// n8n currently inserts a new row for the complaint reply instead of updating
// the original "sent" row, producing duplicates per customer. Collapse rows
// sharing (client_id, customer_phone) into a single logical lifecycle:
//   - keep the most recent row's status and created_at (latest state wins)
//   - inherit complaint_text from whichever row in the group has it
// Rows without a phone number are passed through untouched.
export function dedupeInteractions(items: Interaction[]): Interaction[] {
  const groups = new Map<string, Interaction[]>();
  const passthrough: Interaction[] = [];

  for (const i of items) {
    const phone = (i.customer_phone ?? "").trim();
    if (!phone) {
      passthrough.push(i);
      continue;
    }
    const key = `${i.client_id}::${phone}`;
    const bucket = groups.get(key);
    if (bucket) bucket.push(i);
    else groups.set(key, [i]);
  }

  const merged: Interaction[] = [];
  for (const bucket of groups.values()) {
    // Sort newest first.
    bucket.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    const latest = bucket[0];
    const complaintRow = bucket.find(
      (r) => r.complaint_text && r.complaint_text.trim().length > 0
    );
    merged.push({
      ...latest,
      complaint_text: complaintRow?.complaint_text ?? latest.complaint_text,
    });
  }

  return [...merged, ...passthrough].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}
