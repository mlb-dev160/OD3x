"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, Edit3, X } from "lucide-react";
import type { ContentStatus, SitePage } from "@/lib/types";
import {
  deletePageAction,
  savePageAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";

export function PagesManager({ initialPages }: { initialPages: SitePage[] }) {
  const [pages, setPages] = useState<SitePage[]>(initialPages);
  const [editing, setEditing] = useState<Partial<SitePage> | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    const copy = [...pages];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setPages(copy);
    startTransition(async () => {
      const res = await updateOrderAction("pages", copy.map((p) => p.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (page: SitePage) => {
    const next = !page.is_visible;
    setPages((prev) =>
      prev.map((p) => (p.id === page.id ? { ...p, is_visible: next } : p))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("pages", page.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const res = await savePageAction({
        id: editing.id,
        slug: editing.slug || "",
        title: editing.title || "",
        href: editing.href || "/",
        description: editing.description || "",
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "draft") as ContentStatus,
        sort_order: editing.sort_order ?? pages.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الصفحة؟")) return;
    startTransition(async () => {
      const res = await deletePageAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setPages((prev) => prev.filter((p) => p.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">إدارة الصفحات</h1>
          <p className="text-sm text-slate-400 mt-1">
            أضف، عدّل، أخفِ/أظهر، ورتّب صفحات شريط التنقل والفوتر.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              slug: "",
              href: "/",
              description: "",
              is_visible: true,
              status: "published",
              sort_order: pages.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة صفحة</span>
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
              {editing.id ? "تعديل صفحة" : "صفحة جديدة"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="عنوان الصفحة"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="المعرّف (slug) مثال: contact"
              dir="ltr"
              value={editing.slug || ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="المسار مثال: /games"
              dir="ltr"
              value={editing.href || ""}
              onChange={(e) => setEditing({ ...editing, href: e.target.value })}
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
              placeholder="وصف الصفحة"
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={isPending} className="btn-primary text-xs py-2 px-4 cursor-pointer">
              حفظ الصفحة
            </button>
            <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2 px-4 cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {pages.map((page, idx) => (
          <div
            key={page.id}
            className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{page.title}</span>
                <span className="text-xs font-mono text-slate-400" dir="ltr">
                  {page.href}
                </span>
                {page.status === "draft" && (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-200">
                    مسودة
                  </span>
                )}
                {!page.is_visible && (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-600/30 text-slate-300">
                    مخفية
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">{page.description}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={() => move(idx, -1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300" title="أعلى">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button onClick={() => move(idx, 1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300" title="أسفل">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button onClick={() => toggle(page)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200" title="إظهار/إخفاء">
                {page.is_visible ? <Eye className="w-4 h-4 accent-text" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => setEditing(page)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200" title="تعديل">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => remove(page.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300" title="حذف">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
