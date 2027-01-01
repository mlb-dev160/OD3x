"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { ContentStatus, Founder, FounderSocial } from "@/lib/types";
import {
  deleteFounderAction,
  saveFounderAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";
import { ImageUploader } from "./ImageUploader";

export function FoundersManager({
  initialFounders,
}: {
  initialFounders: Founder[];
}) {
  const [founders, setFounders] = useState<Founder[]>(initialFounders);
  const [editing, setEditing] = useState<Partial<Founder> | null>(null);
  const [socials, setSocials] = useState<FounderSocial[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const openEdit = (founder: Partial<Founder>) => {
    setEditing(founder);
    setSocials(founder.socials || []);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= founders.length) return;
    const copy = [...founders];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setFounders(copy);
    startTransition(async () => {
      const res = await updateOrderAction("founders", copy.map((f) => f.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (founder: Founder) => {
    const next = !founder.is_visible;
    setFounders((prev) =>
      prev.map((f) => (f.id === founder.id ? { ...f, is_visible: next } : f))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("founders", founder.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const res = await saveFounderAction({
        id: editing.id,
        name: editing.name || "",
        role: editing.role || "",
        bio: editing.bio || "",
        avatar_url: editing.avatar_url || "",
        socials,
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "published") as ContentStatus,
        sort_order: editing.sort_order ?? founders.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("حذف هذا الفاوندر؟")) return;
    startTransition(async () => {
      const res = await deleteFounderAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setFounders((prev) => prev.filter((f) => f.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">إدارة الفاوندرز</h1>
          <p className="text-sm text-slate-400 mt-1">
            أضف وعدّل بطاقات المؤسسين وأعضاء الفريق وحساباتهم وصورهم.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEdit({
              name: "",
              role: "",
              bio: "",
              avatar_url: "",
              socials: [],
              is_visible: true,
              status: "published",
              sort_order: founders.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة فاوندر</span>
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
        <div className="hud-card hud-corners rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white">
              {editing.id ? `تعديل: ${editing.name}` : "فاوندر جديد"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="الاسم"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="الدور (مثال: المؤسس ومخرج الألعاب)"
              value={editing.role || ""}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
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
            <textarea
              rows={3}
              placeholder="نبذة مختصرة"
              value={editing.bio || ""}
              onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <ImageUploader
            label="الصورة الشخصية"
            value={editing.avatar_url || ""}
            onChange={(url) => setEditing({ ...editing, avatar_url: url })}
            folder="founders"
          />

          <div className="space-y-3 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">حسابات الفاوندر</h3>
              <button
                type="button"
                onClick={() =>
                  setSocials((prev) => [...prev, { platform: "x", label: "X", url: "" }])
                }
                className="text-xs accent-text hover:underline cursor-pointer"
              >
                + إضافة حساب
              </button>
            </div>
            {socials.map((s, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  value={s.platform}
                  onChange={(e) =>
                    setSocials((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, platform: e.target.value } : item
                      )
                    )
                  }
                  placeholder="المنصة (x / youtube / kick / discord)"
                  dir="ltr"
                  className="sm:col-span-3 rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <input
                  value={s.label}
                  onChange={(e) =>
                    setSocials((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                  placeholder="الاسم الظاهر"
                  className="sm:col-span-3 rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <input
                  value={s.url}
                  onChange={(e) =>
                    setSocials((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item
                      )
                    )
                  }
                  placeholder="https://..."
                  dir="ltr"
                  className="sm:col-span-5 rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => setSocials((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 rounded-xl bg-red-500/15 text-red-300 flex items-center justify-center py-2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={save} disabled={isPending} className="btn-primary text-xs py-2.5 px-5 cursor-pointer">
              حفظ الفاوندر
            </button>
            <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2.5 px-5 cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {founders.map((founder, idx) => (
          <div
            key={founder.id}
            className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              {founder.avatar_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={founder.avatar_url} alt={founder.name} className="w-12 h-12 rounded-xl object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-white/5" />
              )}
              <div>
                <p className="font-bold text-white">{founder.name}</p>
                <p className="text-xs accent-text">{founder.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={() => move(idx, -1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button onClick={() => move(idx, 1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button onClick={() => toggle(founder)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                {founder.is_visible ? <Eye className="w-4 h-4 accent-text" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => openEdit(founder)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => remove(founder.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
