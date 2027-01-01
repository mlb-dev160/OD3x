import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SocialsManager } from "@/components/admin/SocialsManager";
import type { SocialLink } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminSocialsPage() {
  const supabase = await createSupabaseServerClient();
  let socials: SocialLink[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("social_links")
      .select("*")
      .order("sort_order", { ascending: true });
    socials = (data || []) as SocialLink[];
  }
  return <SocialsManager initialSocials={socials} />;
}
