import { createSupabaseServerClient } from "@/lib/supabase/server";
import { FaqsManager } from "@/components/admin/FaqsManager";
import type { FaqItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const supabase = await createSupabaseServerClient();
  let faqs: FaqItem[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("faqs")
      .select("*")
      .order("sort_order", { ascending: true });
    faqs = (data || []) as FaqItem[];
  }
  return <FaqsManager initialFaqs={faqs} />;
}
