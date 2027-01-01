"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { ContentStatus, SiteSection } from "@/lib/types";
import {
  deleteSectionAction,
  saveSectionAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";

export function SectionsManager({
  initialSections,
}: {
  initialSections: SiteSection[];
}) {
  const [sections, setSections] = useState<SiteSection[]>(initialSections);
  const [editing, setEditing] = useState<Partial<SiteSection> | null>(null);
  const [metaText, setMetaText] = useState("{}");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const openEdit = (sec: Partial<SiteSection>) => {
    setEditing(sec);
    setMetaText(JSON.stringify(sec.meta || {}, null, 2));
  };

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setSections(copy);
    startTransition(async () => {
      const res = await updateOrderAction("sections", copy.map((s) => s.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (sec: SiteSection) => {
    const next = !sec.is_visible;
    setSections((prev) =>
      prev.map((s) => (s.id === sec.id ? { ...s, is_visible: next } : s))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("sections", sec.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const save = () => {
    if (!editing) return;
    let parsedMeta: Record<string, unknown> = {};
    try {
      parsedMeta = JSON.parse(metaText || "{}");
    } catch {
      setMsg({ ok: false, text: "صيغة JSON في حقل البيانات الإضافية غير صحيحة." });
      return;
    }

    startTransition(async () => {
      const res = await saveSectionAction({
        id: editing.id,
        page_slug: editing.page_slug || "home",
        section_key: editing.section_key || "custom",
        eyebrow: editing.eyebrow || "",
        title: editing.title || "",
        subtitle: editing.subtitle || "",
        body: editing.body || "",
        cta_primary_label: editing.cta_primary_label || "",
        cta_primary_href: editing.cta_primary_href || "",
        cta_secondary_label: editing.cta_secondary_label || "",
        cta_secondary_href: editing.cta_secondary_href || "",
        meta: parsedMeta,
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "published") as ContentStatus,
        sort_order: editing.sort_order ?? sections.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("حذف هذا القسم؟")) return;
    startTransition(async () => {
      const res = await deleteSectionAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setSections((prev) => prev.filter((s) => s.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">إدارة الأقسام</h1>
          <p className="text-sm text-slate-400 mt-1">
            عدّل نصوص وأزرار وترتيب وإظهار كل قسم في الصفحة الرئيسية والصفحات الأخرى.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEdit({
              page_slug: "home",
              section_key: "",
              eyebrow: "",
              title: "",
              subtitle: "",
              body: "",
              meta: {},
              is_visible: true,
              status: "draft",
              sort_order: sections.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة قسم</span>
        </button>
      </div>

      {msg && (
        <div
          className={`px-4 py-3 rounded-xl text-sm border ${
            msg.ok
              ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
              : "bg-red-500/15 border-red-400/35 text-red-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      {editing && (
        <div className="hud-card hud-corners rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white">
              {editing.id ? `تعديل: ${editing.title}` : "قسم جديد"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="الصفحة (home / games / about)"
              dir="ltr"
              value={editing.page_slug || ""}
              onChange={(e) => setEditing({ ...editing, page_slug: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="مفتاح القسم (hero / process / services / faq / cta)"
              dir="ltr"
              value={editing.section_key || ""}
              onChange={(e) => setEditing({ ...editing, section_key: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="عنوان فرعي صغير (eyebrow)"
              value={editing.eyebrow || ""}
              onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <select
              value={editing.status || "published"}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as ContentStatus })
              }
              className="rounded-xl bg-[#0e1428] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="published">منشور</option>
              <option value="draft">مسودة (معاينة فقط)</option>
            </select>
            <input
              placeholder="العنوان الرئيسي"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="الوصف"
              value={editing.subtitle || ""}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="نص الزر الرئيسي"
              value={editing.cta_primary_label || ""}
              onChange={(e) => setEditing({ ...editing, cta_primary_label: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="رابط الزر الرئيسي"
              dir="ltr"
              value={editing.cta_primary_href || ""}
              onChange={(e) => setEditing({ ...editing, cta_primary_href: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="نص الزر الثانوي"
              value={editing.cta_secondary_label || ""}
              onChange={(e) => setEditing({ ...editing, cta_secondary_label: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="رابط الزر الثانوي"
              dir="ltr"
              value={editing.cta_secondary_href || ""}
              onChange={(e) => setEditing({ ...editing, cta_secondary_href: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs text-slate-300">
                بيانات إضافية JSON (مثل خطوات العمل أو بطاقات الخدمات)
              </label>
              <textarea
                rows={6}
                dir="ltr"
                value={metaText}
                onChange={(e) => setMetaText(e.target.value)}
                className="w-full rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs font-mono text-cyan-100"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={isPending} className="btn-primary text-xs py-2 px-4 cursor-pointer">
              حفظ القسم
            </button>
            <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2 px-4 cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white">{sec.title}</span>
                <span className="text-[11px] font-mono accent-text" dir="ltr">
                  {sec.page_slug}.{sec.section_key}
                </span>
                {sec.status === "draft" && (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-200">
                    مسودة
                  </span>
                )}
                {!sec.is_visible && (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-600/30 text-slate-300">
                    مخفي
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 truncate max-w-xl">
                {sec.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={() => move(idx, -1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button onClick={() => move(idx, 1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button onClick={() => toggle(sec)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                {sec.is_visible ? <Eye className="w-4 h-4 accent-text" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => openEdit(sec)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => remove(sec.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
