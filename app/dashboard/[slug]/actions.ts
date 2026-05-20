"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";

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

  if (error) {
    return { ok: false, msg: error.message };
  }
  if (data?.slug) {
    revalidatePath(`/dashboard/${data.slug}`);
  }
  return { ok: true, msg: "Saved" };
}
