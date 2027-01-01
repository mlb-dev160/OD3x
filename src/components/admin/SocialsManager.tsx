"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { ContentStatus, SocialLink } from "@/lib/types";
import {
  deleteSocialAction,
  saveSocialAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";

export function SocialsManager({
  initialSocials,
}: {
  initialSocials: SocialLink[];
}) {
  const [socials, setSocials] = useState<SocialLink[]>(initialSocials);
  const [editing, setEditing] = useState<Partial<SocialLink> | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= socials.length) return;
    const copy = [...socials];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setSocials(copy);
    startTransition(async () => {
      const res = await updateOrderAction("social_links", copy.map((s) => s.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (item: SocialLink) => {
    const next = !item.is_visible;
    setSocials((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, is_visible: next } : s))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("social_links", item.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const res = await saveSocialAction({
        id: editing.id,
        platform: editing.platform || "website",
        label: editing.label || "",
        handle: editing.handle || "",
        url: editing.url || "",
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "published") as ContentStatus,
        sort_order: editing.sort_order ?? socials.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("حذف هذا الحساب؟")) return;
    startTransition(async () => {
      const res = await deleteSocialAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setSocials((prev) => prev.filter((s) => s.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">إدارة الحسابات الرسمية</h1>
          <p className="text-sm text-slate-400 mt-1">
            روابط منصات الاستديو (X، يوتيوب، كيك، ديسكورد، إنستغرام، ستيم...).
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              platform: "instagram",
              label: "",
              handle: "",
              url: "",
              is_visible: true,
              status: "published",
              sort_order: socials.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة حساب</span>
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
              {editing.id ? "تعديل حساب" : "حساب جديد"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={editing.platform || "website"}
              onChange={(e) => setEditing({ ...editing, platform: e.target.value })}
              className="rounded-xl bg-[#0e1428] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="x">X (Twitter)</option>
              <option value="youtube">YouTube</option>
              <option value="kick">Kick</option>
              <option value="discord">Discord</option>
              <option value="instagram">Instagram</option>
              <option value="steam">Steam</option>
              <option value="github">GitHub</option>
              <option value="website">Website</option>
            </select>
            <input
              placeholder="الاسم الظاهر"
              value={editing.label || ""}
              onChange={(e) => setEditing({ ...editing, label: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="اسم المستخدم (مثال: @od3xstudio)"
              dir="ltr"
              value={editing.handle || ""}
              onChange={(e) => setEditing({ ...editing, handle: e.target.value })}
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
              placeholder="https://..."
              dir="ltr"
              value={editing.url || ""}
              onChange={(e) => setEditing({ ...editing, url: e.target.value })}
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
        {socials.map((item, idx) => (
          <div
            key={item.id}
            className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <p className="font-bold text-white">
                {item.label}{" "}
                <span className="text-xs font-mono text-slate-400" dir="ltr">
                  ({item.platform})
                </span>
              </p>
              <p className="text-xs text-slate-400" dir="ltr">
                {item.url}
              </p>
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
