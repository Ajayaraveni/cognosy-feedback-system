"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";

export type ActionResult = { ok: boolean; msg: string };

async function setStatus(
  interactionId: string,
  status: string,
  slug: string
): Promise<ActionResult> {
  const { error } = await supabase
    .from("interactions")
    .update({ conv_status: status })
    .eq("id", interactionId);

  if (error) return { ok: false, msg: error.message };

  revalidatePath(`/dashboard/${slug}`);
  return { ok: true, msg: "Updated" };
}

export async function resolveComplaint(
  interactionId: string,
  slug: string
): Promise<ActionResult> {
  const res = await setStatus(interactionId, "closed", slug);
  return res.ok ? { ok: true, msg: "Marked as resolved" } : res;
}

export async function reopenTicket(
  interactionId: string,
  slug: string
): Promise<ActionResult> {
  const res = await setStatus(interactionId, "awaiting_reply", slug);
  return res.ok ? { ok: true, msg: "Ticket reopened" } : res;
}

export async function moveToComplaints(
  interactionId: string,
  slug: string
): Promise<ActionResult> {
  // Surface a complaint by setting status to "open"; complaint_text must already exist.
  const { data, error: readErr } = await supabase
    .from("interactions")
    .select("complaint_text")
    .eq("id", interactionId)
    .maybeSingle();

  if (readErr) return { ok: false, msg: readErr.message };
  if (!data?.complaint_text || !data.complaint_text.trim()) {
    return {
      ok: false,
      msg: "Cannot move to Complaints: no complaint text on this row.",
    };
  }

  const res = await setStatus(interactionId, "open", slug);
  return res.ok ? { ok: true, msg: "Moved to Complaints" } : res;
}

export async function sendFollowup(
  interactionId: string,
  slug: string
): Promise<ActionResult> {
  // Load row to build webhook payload (no relational join — schema cache safe).
  const { data: row, error: fetchError } = await supabase
    .from("interactions")
    .select(
      "id, client_id, customer_name, customer_phone, customer_area, conv_status"
    )
    .eq("id", interactionId)
    .single();

  if (fetchError || !row) {
    return { ok: false, msg: fetchError?.message ?? "Interaction not found" };
  }

  let businessName: string | null = null;
  if (row.client_id) {
    const { data: clientRow } = await supabase
      .from("clients")
      .select("business_name")
      .eq("id", row.client_id)
      .maybeSingle();
    businessName = clientRow?.business_name ?? null;
  }

  const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    return { ok: false, msg: "Automation webhook is not configured" };
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interaction_id: row.id,
        client_id: row.client_id,
        business_name: businessName,
        customer_name: row.customer_name,
        customer_phone: row.customer_phone,
        customer_area: row.customer_area,
        kind: "followup",
      }),
    });
    if (!res.ok) return { ok: false, msg: `Automation failed (${res.status})` };
  } catch (e) {
    return {
      ok: e instanceof Error ? false : false,
      msg: e instanceof Error ? e.message : "Network error",
    };
  }

  const { error: updateErr } = await supabase
    .from("interactions")
    .update({ conv_status: "sent" })
    .eq("id", interactionId);

  if (updateErr) {
    return {
      ok: false,
      msg: `Follow-up sent but status update failed: ${updateErr.message}`,
    };
  }

  revalidatePath(`/dashboard/${slug}`);
  return { ok: true, msg: "Follow-up sent" };
}

export async function updateClientSettings(
  id: string,
  patch: {
    business_name: string;
    owner_phone: string;
    review_link: string;
  }
): Promise<{ ok: boolean; msg: string }> {
  const { data, error } = await supabase
    .from("clients")
    .update({
      business_name: patch.business_name,
      owner_phone: patch.owner_phone || null,
      review_link: patch.review_link || null,
    })
    .eq("id", id)
    .select("slug")
    .single();

  if (error) return { ok: false, msg: error.message };
  if (data?.slug) revalidatePath(`/dashboard/${data.slug}`);
  return { ok: true, msg: "Saved" };
}
