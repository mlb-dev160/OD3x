"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { slugify } from "@/lib/utils";
import type { ContentStatus } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  message: string;
}

const allowedColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "صيغة اللون غير صحيحة (مثال: #55e0ff)");

async function getVerifiedClient() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase غير مُعدّ بعد.");
  }
  return supabase;
}

function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/games");
  revalidatePath("/about");
  revalidatePath("/admin", "layout");
}

// ----------------------------------------------------------------------------
// تسجيل الدخول والخروج
// ----------------------------------------------------------------------------
export async function loginAdminAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "يرجى إعداد ملف .env.local ببيانات Supabase أولاً (راجع README.md).",
    };
  }

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { ok: false, message: "أدخل البريد الإلكتروني وكلمة المرور." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "تعذّر الاتصال بـ Supabase." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { ok: false, message: "بيانات الدخول غير صحيحة." };
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "هذا الحساب لا يملك صلاحية الأدمن في جدول admins بقاعدة البيانات.",
    };
  }

  redirect("/admin");
}

export async function logoutAdminAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

// ----------------------------------------------------------------------------
// نشر جميع المسودات دفعة واحدة
// ----------------------------------------------------------------------------
export async function publishAllDraftsAction(): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.rpc("publish_all_drafts");
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم نشر جميع المسودات على الموقع بنجاح." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "فشل النشر.",
    };
  }
}

// ----------------------------------------------------------------------------
// إعدادات الموقع (الشعار، الألوان، النصوص، النبذة)
// ----------------------------------------------------------------------------
export async function saveSettingsAction(
  formData: FormData,
  mode: "draft" | "publish"
): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();

    const bgColor = String(formData.get("bg_color") || "#090c18").trim();
    const accentColor = String(formData.get("accent_color") || "#55e0ff").trim();

    if (!allowedColor.safeParse(bgColor).success) {
      return { ok: false, message: "لون الخلفية يجب أن يكون بصيغة Hex مثل #090c18." };
    }
    if (!allowedColor.safeParse(accentColor).success) {
      return { ok: false, message: "اللون المميز يجب أن يكون بصيغة Hex مثل #55e0ff." };
    }

    const payload = {
      brand_name: String(formData.get("brand_name") || "OD3x Studio").trim(),
      tagline: String(formData.get("tagline") || "").trim(),
      bg_color: bgColor,
      accent_color: accentColor,
      logo_url: String(formData.get("logo_url") || "").trim(),
      mark_url: String(formData.get("mark_url") || "").trim(),
      banner_url: String(formData.get("banner_url") || "").trim(),
      cover_url: String(formData.get("cover_url") || "").trim(),
      preloader_text: String(formData.get("preloader_text") || "جاري تجهيز العالم").trim(),
      about_bio: String(formData.get("about_bio") || "").trim(),
      about_vision: String(formData.get("about_vision") || "").trim(),
      contact_title: String(formData.get("contact_title") || "").trim(),
      contact_subtitle: String(formData.get("contact_subtitle") || "").trim(),
      contact_cta_label: String(formData.get("contact_cta_label") || "").trim(),
      contact_cta_url: String(formData.get("contact_cta_url") || "").trim(),
      footer_text: String(formData.get("footer_text") || "").trim(),
    };

    if (mode === "draft") {
      const { error } = await supabase
        .from("site_settings_draft")
        .upsert({ id: 1, payload });
      if (error) return { ok: false, message: error.message };
      revalidateSite();
      return { ok: true, message: "تم حفظ الإعدادات كمسودة. اضغط «معاينة» لمشاهدتها قبل النشر." };
    }

    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: 1, ...payload });
    if (error) return { ok: false, message: error.message };

    await supabase.from("site_settings_draft").delete().eq("id", 1);
    revalidateSite();
    return { ok: true, message: "تم تحديث ونشر إعدادات الموقع بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الصفحات (Pages CRUD)
// ----------------------------------------------------------------------------
export async function savePageAction(payload: {
  id?: string;
  slug: string;
  title: string;
  href: string;
  description: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      slug: slugify(payload.slug || payload.title),
      title: payload.title.trim(),
      href: payload.href.trim().startsWith("/") ? payload.href.trim() : `/${payload.href.trim()}`,
      description: payload.description.trim(),
      is_visible: payload.is_visible,
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    const { error } = payload.id
      ? await supabase.from("pages").update(row).eq("id", payload.id)
      : await supabase.from("pages").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ الصفحة بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deletePageAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("pages").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف الصفحة." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الأقسام (Sections CRUD)
// ----------------------------------------------------------------------------
export async function saveSectionAction(payload: {
  id?: string;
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
  meta: Record<string, unknown>;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      page_slug: payload.page_slug,
      section_key: slugify(payload.section_key),
      eyebrow: payload.eyebrow,
      title: payload.title,
      subtitle: payload.subtitle,
      body: payload.body,
      cta_primary_label: payload.cta_primary_label,
      cta_primary_href: payload.cta_primary_href,
      cta_secondary_label: payload.cta_secondary_label,
      cta_secondary_href: payload.cta_secondary_href,
      meta: payload.meta || {},
      is_visible: payload.is_visible,
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    const { error } = payload.id
      ? await supabase.from("sections").update(row).eq("id", payload.id)
      : await supabase.from("sections").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ القسم بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deleteSectionAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("sections").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف القسم." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الألعاب (Games CRUD)
// ----------------------------------------------------------------------------
export async function saveGameAction(payload: {
  id?: string;
  slug: string;
  title: string;
  short_description: string;
  full_description: string;
  platform: string;
  genre: string;
  release_status: string;
  external_url: string;
  cover_url: string;
  gallery: Array<{ url: string; caption?: string }>;
  highlights: string[];
  is_featured: boolean;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      slug: slugify(payload.slug || payload.title),
      title: payload.title.trim(),
      short_description: payload.short_description.trim(),
      full_description: payload.full_description.trim(),
      platform: payload.platform.trim(),
      genre: payload.genre.trim(),
      release_status: payload.release_status.trim(),
      external_url: payload.external_url.trim(),
      cover_url: payload.cover_url.trim(),
      gallery: payload.gallery || [],
      highlights: (payload.highlights || []).map((h) => h.trim()).filter(Boolean),
      is_featured: Boolean(payload.is_featured),
      is_visible: Boolean(payload.is_visible),
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    if (!row.title) {
      return { ok: false, message: "اسم اللعبة مطلوب." };
    }

    const { error } = payload.id
      ? await supabase.from("games").update(row).eq("id", payload.id)
      : await supabase.from("games").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ اللعبة بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deleteGameAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("games").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف اللعبة." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الفاوندرز (Founders CRUD)
// ----------------------------------------------------------------------------
export async function saveFounderAction(payload: {
  id?: string;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
  socials: Array<{ platform: string; label: string; url: string }>;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      name: payload.name.trim(),
      role: payload.role.trim(),
      bio: payload.bio.trim(),
      avatar_url: payload.avatar_url.trim(),
      socials: (payload.socials || []).filter((s) => s.url.trim()),
      is_visible: Boolean(payload.is_visible),
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    if (!row.name) {
      return { ok: false, message: "اسم الفاوندر مطلوب." };
    }

    const { error } = payload.id
      ? await supabase.from("founders").update(row).eq("id", payload.id)
      : await supabase.from("founders").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ بيانات الفاوندر بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deleteFounderAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("founders").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف الفاوندر." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الحسابات الرسمية (Social Links CRUD)
// ----------------------------------------------------------------------------
export async function saveSocialAction(payload: {
  id?: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      platform: payload.platform.trim(),
      label: payload.label.trim(),
      handle: payload.handle.trim(),
      url: payload.url.trim(),
      is_visible: Boolean(payload.is_visible),
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    const { error } = payload.id
      ? await supabase.from("social_links").update(row).eq("id", payload.id)
      : await supabase.from("social_links").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ الحساب بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deleteSocialAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("social_links").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف الحساب." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// الأسئلة الشائعة (FAQ CRUD)
// ----------------------------------------------------------------------------
export async function saveFaqAction(payload: {
  id?: string;
  category: string;
  question: string;
  answer: string;
  is_visible: boolean;
  status: ContentStatus;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const row = {
      category: payload.category.trim() || "عام",
      question: payload.question.trim(),
      answer: payload.answer.trim(),
      is_visible: Boolean(payload.is_visible),
      status: payload.status,
      sort_order: Number(payload.sort_order) || 0,
    };

    const { error } = payload.id
      ? await supabase.from("faqs").update(row).eq("id", payload.id)
      : await supabase.from("faqs").insert(row);

    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حفظ السؤال بنجاح." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function deleteFaqAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: "تم حذف السؤال." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

// ----------------------------------------------------------------------------
// تبديل الإظهار / الإخفاء أو الحالة أو الترتيب لأي جدول مسموح
// ----------------------------------------------------------------------------
type ReorderTable = "pages" | "sections" | "games" | "founders" | "social_links" | "faqs";

export async function updateOrderAction(
  table: ReorderTable,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    for (let i = 0; i < orderedIds.length; i++) {
      const { error } = await supabase
        .from(table)
        .update({ sort_order: i + 1 })
        .eq("id", orderedIds[i]);
      if (error) return { ok: false, message: error.message };
    }
    revalidateSite();
    return { ok: true, message: "تم حفظ الترتيب الجديد." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}

export async function toggleVisibilityAction(
  table: ReorderTable,
  id: string,
  nextVisible: boolean
): Promise<ActionResult> {
  try {
    const supabase = await getVerifiedClient();
    const { error } = await supabase
      .from(table)
      .update({ is_visible: nextVisible })
      .eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidateSite();
    return { ok: true, message: nextVisible ? "تم إظهار العنصر." : "تم إخفاء العنصر." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "خطأ غير متوقع." };
  }
}
