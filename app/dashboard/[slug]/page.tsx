import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { DashboardClient } from "./DashboardClient";
import type { Client, Interaction } from "./types";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select(
      "id, business_name, slug, owner_phone, review_link"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (clientError) {
    throw new Error(clientError.message);
  }
  if (!client) {
    notFound();
  }

  const { data: interactions, error: interactionsError } = await supabase
    .from("interactions")
    .select(
      "id, client_id, customer_name, customer_phone, customer_area, complaint_text, conv_status, created_at"
    )
    .eq("client_id", client.id)
    .order("created_at", { ascending: false })
    .limit(200);

  if (interactionsError) {
    throw new Error(interactionsError.message);
  }

  return (
    <DashboardClient
      client={client as Client}
      interactions={(interactions ?? []) as Interaction[]}
    />
  );
}
