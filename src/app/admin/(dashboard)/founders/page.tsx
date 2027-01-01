import { createSupabaseServerClient } from "@/lib/supabase/server";
import { FoundersManager } from "@/components/admin/FoundersManager";
import type { Founder } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminFoundersPage() {
  const supabase = await createSupabaseServerClient();
  let founders: Founder[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("founders")
      .select("*")
      .order("sort_order", { ascending: true });
    founders = (data || []) as Founder[];
  }
  return <FoundersManager initialFounders={founders} />;
}
