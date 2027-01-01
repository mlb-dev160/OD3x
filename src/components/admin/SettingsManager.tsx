"use client";

import { useState, useTransition } from "react";
import { Save, Rocket } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { saveSettingsAction } from "@/app/admin/actions";
import { ImageUploader } from "./ImageUploader";

export function SettingsManager({
  initialSettings,
  hasDraft,
}: {
  initialSettings: SiteSettings;
  hasDraft: boolean;
}) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const update = (key: keyof SiteSettings, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const submit = (mode: "draft" | "publish") => {
    setMessage(null);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (typeof v === "string") fd.append(k, v);
    });

    startTransition(async () => {
      const res = await saveSettingsAction(fd, mode);
      setMessage({ ok: res.ok, text: res.message });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">الهوية والألوان والنصوص</h1>
          <p className="text-sm text-slate-400 mt-1">
            عدّل الشعار، صور الهوية، الألوان، ونبذة الاستديو مع حفظ كمسودة أو نشر مباشر.
          </p>
        </div>
        {hasDraft && (
          <span className="px-3 py-1 rounded-full text-xs bg-amber-500/15 text-amber-200 border border-amber-400/35">
            توجد مسودة محفوظة غير منشورة
          </span>
        )}
      </div>

      {message && (
        <div
          className={`px-4 py-3 rounded-xl text-sm border ${
            message.ok
              ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
              : "bg-red-500/15 border-red-400/35 text-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="hud-card rounded-2xl p-6 space-y-6">
        <h2 className="text-base font-bold text-white border-b border-white/10 pb-3">
          معلومات الاستديو والألوان
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">اسم الاستديو</label>
            <input
              value={form.brand_name}
              onChange={(e) => update("brand_name", e.target.value)}
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">نص شاشة التحميل</label>
            <input
              value={form.preloader_text}
              onChange={(e) => update("preloader_text", e.target.value)}
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">الوصف المختصر (Tagline)</label>
            <input
              value={form.tagline}
              onChange={(e) => update("tagline", e.target.value)}
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">لون الخلفية</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.bg_color}
                onChange={(e) => update("bg_color", e.target.value)}
                className="w-12 h-10 rounded-lg border border-white/15 bg-transparent cursor-pointer"
              />
              <input
                value={form.bg_color}
                onChange={(e) => update("bg_color", e.target.value)}
                dir="ltr"
                className="flex-1 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2 text-sm text-white font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">اللون المميز (Accent)</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.accent_color}
                onChange={(e) => update("accent_color", e.target.value)}
                className="w-12 h-10 rounded-lg border border-white/15 bg-transparent cursor-pointer"
              />
              <input
                value={form.accent_color}
                onChange={(e) => update("accent_color", e.target.value)}
                dir="ltr"
                className="flex-1 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2 text-sm text-white font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="hud-card rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-white border-b border-white/10 pb-3">
          الشعار والصور الأساسية
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUploader
            label="الشعار الكامل (logo)"
            value={form.logo_url}
            onChange={(url) => update("logo_url", url)}
            folder="brand"
          />
          <ImageUploader
            label="الأيقونة المربعة (mark)"
            value={form.mark_url}
            onChange={(url) => update("mark_url", url)}
            folder="brand"
          />
          <ImageUploader
            label="البانر العرضي (banner)"
            value={form.banner_url}
            onChange={(url) => update("banner_url", url)}
            folder="brand"
          />
          <ImageUploader
            label="غلاف المشاركة وصفحة من نحن (cover)"
            value={form.cover_url}
            onChange={(url) => update("cover_url", url)}
            folder="brand"
          />
        </div>
      </div>

      <div className="hud-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white border-b border-white/10 pb-3">
          نبذة الاستديو والتواصل والفوتر
        </h2>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">
              نبذة عن الاستديو (تظهر في صفحة من نحن)
            </label>
            <textarea
              rows={4}
              value={form.about_bio}
              onChange={(e) => update("about_bio", e.target.value)}
              placeholder="اكتب قصة الاستديو وأهدافه..."
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">رؤيتنا</label>
            <textarea
              rows={3}
              value={form.about_vision}
              onChange={(e) => update("about_vision", e.target.value)}
              placeholder="اكتب رؤية الاستديو..."
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200">عنوان الدعوة للتواصل</label>
              <input
                value={form.contact_title}
                onChange={(e) => update("contact_title", e.target.value)}
                className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200">نص زر التواصل</label>
              <input
                value={form.contact_cta_label}
                onChange={(e) => update("contact_cta_label", e.target.value)}
                className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200">وصف التواصل</label>
              <input
                value={form.contact_subtitle}
                onChange={(e) => update("contact_subtitle", e.target.value)}
                className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200">رابط زر التواصل</label>
              <input
                value={form.contact_cta_url}
                onChange={(e) => update("contact_cta_url", e.target.value)}
                dir="ltr"
                className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200">نص حقوق الفوتر</label>
              <input
                value={form.footer_text}
                onChange={(e) => update("footer_text", e.target.value)}
                className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => submit("draft")}
          disabled={isPending}
          className="btn-secondary text-sm py-2.5 px-5 cursor-pointer"
        >
          <Save className="w-4 h-4 accent-text" />
          <span>حفظ كمسودة للمعاينة</span>
        </button>
        <button
          type="button"
          onClick={() => submit("publish")}
          disabled={isPending}
          className="btn-primary text-sm py-2.5 px-5 cursor-pointer"
        >
          <Rocket className="w-4 h-4" />
          <span>{isPending ? "جاري الحفظ..." : "حفظ ونشر مباشرة"}</span>
        </button>
      </div>
    </div>
  );
}
