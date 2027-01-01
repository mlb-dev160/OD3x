"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { ContentStatus, FaqItem } from "@/lib/types";
import {
  deleteFaqAction,
  saveFaqAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";

export function FaqsManager({ initialFaqs }: { initialFaqs: FaqItem[] }) {
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [editing, setEditing] = useState<Partial<FaqItem> | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= faqs.length) return;
    const copy = [...faqs];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setFaqs(copy);
    startTransition(async () => {
      const res = await updateOrderAction("faqs", copy.map((f) => f.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (item: FaqItem) => {
    const next = !item.is_visible;
    setFaqs((prev) =>
      prev.map((f) => (f.id === item.id ? { ...f, is_visible: next } : f))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("faqs", item.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const res = await saveFaqAction({
        id: editing.id,
        category: editing.category || "عام",
        question: editing.question || "",
        answer: editing.answer || "",
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "published") as ContentStatus,
        sort_order: editing.sort_order ?? faqs.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("حذف هذا السؤال؟")) return;
    startTransition(async () => {
      const res = await deleteFaqAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setFaqs((prev) => prev.filter((f) => f.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">الأسئلة الشائعة</h1>
          <p className="text-sm text-slate-400 mt-1">
            أضف وعدّل الأسئلة حسب التصنيف، أو أخفِ قسم الأسئلة بالكامل من صفحة الأقسام.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              category: "عام",
              question: "",
              answer: "",
              is_visible: true,
              status: "published",
              sort_order: faqs.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سؤال</span>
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
              {editing.id ? "تعديل سؤال" : "سؤال جديد"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="التصنيف (عام / الألعاب / التواصل)"
              value={editing.category || ""}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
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
              <option value="draft">مسودة</option>
            </select>
            <input
              placeholder="السؤال"
              value={editing.question || ""}
              onChange={(e) => setEditing({ ...editing, question: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="الإجابة"
              value={editing.answer || ""}
              onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={isPending} className="btn-primary text-xs py-2 px-4 cursor-pointer">
              حفظ
            </button>
            <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2 px-4 cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {faqs.map((item, idx) => (
          <div
            key={item.id}
            className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 max-w-2xl">
              <p className="font-bold text-white">
                {item.question}{" "}
                <span className="text-[11px] accent-text font-normal">
                  [{item.category}]
                </span>
              </p>
              <p className="text-xs text-slate-400 truncate">{item.answer}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => move(idx, -1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button onClick={() => move(idx, 1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button onClick={() => toggle(item)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                {item.is_visible ? <Eye className="w-4 h-4 accent-text" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => setEditing(item)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => remove(item.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
