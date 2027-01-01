import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SectionsManager } from "@/components/admin/SectionsManager";
import type { SiteSection } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminSectionsPage() {
  const supabase = await createSupabaseServerClient();
  let sections: SiteSection[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("sections")
      .select("*")
      .order("sort_order", { ascending: true });
    sections = (data || []) as SiteSection[];
  }
  return <SectionsManager initialSections={sections} />;
}
