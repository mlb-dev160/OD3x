export type ContentStatus = "draft" | "published";

export type SocialPlatform = "x" | "youtube" | "kick" | "discord" | "instagram" | "steam" | "github" | "website";

export interface SiteSettings {
  id: number;
  brand_name: string;
  tagline: string;
  bg_color: string;
  accent_color: string;
  logo_url: string;
  mark_url: string;
  banner_url: string;
  cover_url: string;
  preloader_text: string;
  about_bio: string;
  about_vision: string;
  contact_title: string;
  contact_subtitle: string;
  contact_cta_label: string;
  contact_cta_url: string;
  footer_text: string;
  updated_at?: string;
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  href: string;
  description: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  updated_at?: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ServiceItem {
  icon: "gamepad" | "book" | "box" | "sparkles" | "code" | "layers";
  title: string;
  description: string;
}

export interface SectionMeta {
  badge_status?: string;
  steps?: ProcessStep[];
  items?: ServiceItem[];
  [key: string]: unknown;
}

export interface SiteSection {
  id: string;
  page_slug: string;
  section_key: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  meta: SectionMeta;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  updated_at?: string;
}

export interface GameGalleryItem {
  url: string;
  caption?: string;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  full_description: string;
  platform: string;
  genre: string;
  release_status: string;
  external_url: string;
  cover_url: string;
  gallery: GameGalleryItem[];
  highlights: string[];
  is_featured: boolean;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface FounderSocial {
  platform: SocialPlatform | string;
  label: string;
  url: string;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
  socials: FounderSocial[];
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform | string;
  label: string;
  handle: string;
  url: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  updated_at?: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
  updated_at?: string;
}

export interface SiteBundle {
  settings: SiteSettings;
  pages: SitePage[];
  sections: SiteSection[];
  games: Game[];
  founders: Founder[];
  socialLinks: SocialLink[];
  faqs: FaqItem[];
  isPreview: boolean;
  isSupabaseConfigured: boolean;
}
