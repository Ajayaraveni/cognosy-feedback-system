import { supabase } from "@/lib/supabase";
import { IntakeExperience, type QueueItem } from "./IntakeExperience";

export const dynamic = "force-dynamic";

export default async function IntakePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: client } = await supabase
    .from("clients")
    .select("id, business_name, slug")
    .eq("slug", slug)
    .maybeSingle();

  const businessName = client?.business_name ?? "Cognosy AI";
  const clientId = client?.id ?? "cognosy-ai";

  // Today's queue (created today, regardless of status)
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  let queue: QueueItem[] = [];
  if (client?.id) {
    const { data } = await supabase
      .from("interactions")
      .select("id, customer_name, customer_phone, customer_area, conv_status, created_at")
      .eq("client_id", client.id)
      .gte("created_at", startOfDay.toISOString())
      .order("created_at", { ascending: false })
      .limit(50);
    queue = (data ?? []) as QueueItem[];
  }

  return (
    <IntakeExperience
      slug={slug}
      businessName={businessName}
      clientId={clientId}
      initialQueue={queue}
    />
  );
}
