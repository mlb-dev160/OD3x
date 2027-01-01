import { draftMode } from "next/headers";
import { getAdminSession } from "./auth";
import {
  DEFAULT_FAQS,
  DEFAULT_FOUNDERS,
  DEFAULT_GAMES,
  DEFAULT_PAGES,
  DEFAULT_SECTIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
} from "./default-data";
import { isSupabaseConfigured } from "./supabase/env";
import { createSupabaseServerClient } from "./supabase/server";
import type {
  FaqItem,
  Founder,
  Game,
  SiteBundle,
  SitePage,
  SiteSection,
  SiteSettings,
  SocialLink,
} from "./types";

export async function getSiteBundle(): Promise<SiteBundle> {
  const configured = isSupabaseConfigured();
  const { isEnabled: isDraftEnabled } = await draftMode();

  if (!configured) {
    return {
      settings: DEFAULT_SETTINGS,
      pages: DEFAULT_PAGES,
      sections: DEFAULT_SECTIONS,
      games: DEFAULT_GAMES,
      founders: DEFAULT_FOUNDERS,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      faqs: DEFAULT_FAQS,
      isPreview: false,
      isSupabaseConfigured: false,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      settings: DEFAULT_SETTINGS,
      pages: DEFAULT_PAGES,
      sections: DEFAULT_SECTIONS,
      games: DEFAULT_GAMES,
      founders: DEFAULT_FOUNDERS,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      faqs: DEFAULT_FAQS,
      isPreview: false,
      isSupabaseConfigured: false,
    };
  }

  // لا نُفعّل المعاينة إلا إذا كان المستخدم أدمن حقيقي موثّق في السيرفر
  const admin = isDraftEnabled ? await getAdminSession() : null;
  const isPreview = Boolean(isDraftEnabled && admin);

  try {
    const [
      settingsRes,
      draftSettingsRes,
      pagesRes,
      sectionsRes,
      gamesRes,
      foundersRes,
      socialsRes,
      faqsRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      isPreview
        ? supabase
            .from("site_settings_draft")
            .select("payload")
            .eq("id", 1)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase.from("pages").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("sections")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("games").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("founders")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("social_links")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    ]);

    const publishedSettings: SiteSettings = settingsRes.data
      ? { ...DEFAULT_SETTINGS, ...settingsRes.data }
      : DEFAULT_SETTINGS;

    const draftPayload =
      isPreview && draftSettingsRes.data?.payload
        ? (draftSettingsRes.data.payload as Partial<SiteSettings>)
        : null;

    const settings: SiteSettings = draftPayload
      ? { ...publishedSettings, ...draftPayload }
      : publishedSettings;

    const filterVisible = <T extends { is_visible: boolean; status: string }>(
      rows: T[] | null
    ): T[] => {
      if (!rows) return [];
      if (isPreview) return rows;
      return rows.filter((r) => r.is_visible && r.status === "published");
    };

    const rawPages = (pagesRes.data?.length
      ? filterVisible(pagesRes.data as SitePage[])
      : DEFAULT_PAGES) as SitePage[];

    const existingSlugs = new Set(rawPages.map((p) => p.slug));
    const missingDefaultPages = DEFAULT_PAGES.filter(
      (p) => !existingSlugs.has(p.slug) && (p.slug === "social" || p.slug === "team")
    );
    const pages = [...rawPages, ...missingDefaultPages].sort(
      (a, b) => a.sort_order - b.sort_order
    );

    const sections = (sectionsRes.data?.length
      ? filterVisible(sectionsRes.data as SiteSection[])
      : DEFAULT_SECTIONS) as SiteSection[];

    const games = filterVisible((gamesRes.data || []) as Game[]);
    const founders = (foundersRes.data
      ? filterVisible(foundersRes.data as Founder[])
      : DEFAULT_FOUNDERS) as Founder[];
    const socialLinks = (socialsRes.data
      ? filterVisible(socialsRes.data as SocialLink[])
      : DEFAULT_SOCIAL_LINKS) as SocialLink[];
    const faqs = (faqsRes.data
      ? filterVisible(faqsRes.data as FaqItem[])
      : DEFAULT_FAQS) as FaqItem[];

    return {
      settings,
      pages,
      sections,
      games,
      founders,
      socialLinks,
      faqs,
      isPreview,
      isSupabaseConfigured: true,
    };
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      pages: DEFAULT_PAGES,
      sections: DEFAULT_SECTIONS,
      games: DEFAULT_GAMES,
      founders: DEFAULT_FOUNDERS,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      faqs: DEFAULT_FAQS,
      isPreview: false,
      isSupabaseConfigured: true,
    };
  }
}

export async function getGameBySlug(slug: string): Promise<{
  game: Game | null;
  bundle: SiteBundle;
}> {
  const bundle = await getSiteBundle();
  const game = bundle.games.find((g) => g.slug === slug) || null;
  return { game, bundle };
}

export function getSection(
  sections: SiteSection[],
  pageSlug: string,
  key: string
): SiteSection | undefined {
  return sections.find(
    (s) => s.page_slug === pageSlug && s.section_key === key
  );
}
