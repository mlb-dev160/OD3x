import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS } from "@/lib/default-data";
import { SettingsManager } from "@/components/admin/SettingsManager";
import type { SiteSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = await createSupabaseServerClient();
  let settings: SiteSettings = DEFAULT_SETTINGS;
  let hasDraft = false;

  if (supabase) {
    const [pub, draft] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("site_settings_draft").select("payload").eq("id", 1).maybeSingle(),
    ]);

    const published = pub.data ? { ...DEFAULT_SETTINGS, ...pub.data } : DEFAULT_SETTINGS;
    if (draft.data?.payload) {
      hasDraft = true;
      settings = { ...published, ...(draft.data.payload as Partial<SiteSettings>) };
    } else {
      settings = published;
    }
  }

  return <SettingsManager initialSettings={settings} hasDraft={hasDraft} />;
}
