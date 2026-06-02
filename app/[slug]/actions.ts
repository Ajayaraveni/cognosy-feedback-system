"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { QueueItem } from "./IntakeExperience";

export type ActionResult<T = undefined> = T extends undefined
  ? { ok: true; msg: string } | { ok: false; msg: string }
  : { ok: true; msg: string; data: T } | { ok: false; msg: string };

export async function addToQueue(
  clientId: string,
  slug: string,
  input: {
    customer_name: string;
    customer_phone: string;
    customer_area: string;
  }
): Promise<ActionResult<QueueItem>> {

  // Check if this customer already exists for this client
  const { data: existingCustomer, error: duplicateError } = await supabase
    .from("interactions")
    .select("id")
    .eq("client_id", clientId)
    .eq("customer_phone", input.customer_phone)
    .limit(1);

  if (duplicateError) {
    return {
      ok: false,
      msg: "Failed to check for duplicate customer",
    };
  }

  if (existingCustomer && existingCustomer.length > 0) {
    return {
      ok: false,
      msg: "This customer has already received a feedback request.",
    };
  }

  const { data, error } = await supabase
    .from("interactions")
    .insert({
      client_id: clientId,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_area: input.customer_area,
      conv_status: "awaiting_reply",
    })
    .select(
      "id, customer_name, customer_phone, customer_area, conv_status, created_at"
    )
    .single();

  if (error || !data) {
    return { ok: false, msg: error?.message ?? "Failed to add customer" };
  }

  revalidatePath(`/${slug}`);
  return { ok: true, msg: "Added to queue", data: data as QueueItem };
}

export async function sendFeedback(
  interactionId: string,
  slug: string
): Promise<ActionResult> {
  // 1. Load interaction row.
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

  // 2. Load client row separately (no FK join — schema cache may not know the relation).
  let businessName: string | null = null;
  if (row.client_id) {
    const { data: clientRow } = await supabase
      .from("clients")
      .select("business_name")
      .eq("id", row.client_id)
      .maybeSingle();
    businessName = clientRow?.business_name ?? null;
  }

  // 3. Fire the webhook BEFORE flipping status — if it fails, the row stays pending so the user can retry.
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
      }),
    });
    if (!res.ok) {
      return { ok: false, msg: `Automation failed (${res.status})` };
    }
  } catch (e) {
    return {
      ok: false,
      msg: e instanceof Error ? e.message : "Network error reaching automation",
    };
  }

  // 3. Webhook accepted — flip status to 'sent'.
  const { error: updateError } = await supabase
    .from("interactions")
    .update({ conv_status: "sent" })
    .eq("id", interactionId);

  if (updateError) {
    return {
      ok: false,
      msg: `Automation triggered but status update failed: ${updateError.message}`,
    };
  }

  revalidatePath(`/${slug}`);
  return { ok: true, msg: "Feedback request sent" };
}
