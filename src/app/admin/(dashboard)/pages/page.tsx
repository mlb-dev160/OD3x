import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PagesManager } from "@/components/admin/PagesManager";
import type { SitePage } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const supabase = await createSupabaseServerClient();
  let pages: SitePage[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("pages")
      .select("*")
      .order("sort_order", { ascending: true });
    pages = (data || []) as SitePage[];
  }
  return <PagesManager initialPages={pages} />;
}
