"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { ContentStatus, Game, GameGalleryItem } from "@/lib/types";
import {
  deleteGameAction,
  saveGameAction,
  toggleVisibilityAction,
  updateOrderAction,
} from "@/app/admin/actions";
import { ImageUploader } from "./ImageUploader";

export function GamesManager({ initialGames }: { initialGames: Game[] }) {
  const [games, setGames] = useState<Game[]>(initialGames);
  const [editing, setEditing] = useState<Partial<Game> | null>(null);
  const [highlightsText, setHighlightsText] = useState("");
  const [gallery, setGallery] = useState<GameGalleryItem[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newGalleryCaption, setNewGalleryCaption] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const openEdit = (game: Partial<Game>) => {
    setEditing(game);
    setHighlightsText((game.highlights || []).join("\n"));
    setGallery(game.gallery || []);
    setNewGalleryUrl("");
    setNewGalleryCaption("");
  };

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= games.length) return;
    const copy = [...games];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setGames(copy);
    startTransition(async () => {
      const res = await updateOrderAction("games", copy.map((g) => g.id));
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const toggle = (game: Game) => {
    const next = !game.is_visible;
    setGames((prev) =>
      prev.map((g) => (g.id === game.id ? { ...g, is_visible: next } : g))
    );
    startTransition(async () => {
      const res = await toggleVisibilityAction("games", game.id, next);
      setMsg({ ok: res.ok, text: res.message });
    });
  };

  const addGalleryItem = () => {
    if (!newGalleryUrl.trim()) return;
    setGallery((prev) => [
      ...prev,
      { url: newGalleryUrl.trim(), caption: newGalleryCaption.trim() },
    ]);
    setNewGalleryUrl("");
    setNewGalleryCaption("");
  };

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const res = await saveGameAction({
        id: editing.id,
        slug: editing.slug || editing.title || "",
        title: editing.title || "",
        short_description: editing.short_description || "",
        full_description: editing.full_description || "",
        platform: editing.platform || "",
        genre: editing.genre || "",
        release_status: editing.release_status || "قيد التطوير",
        external_url: editing.external_url || "",
        cover_url: editing.cover_url || "",
        gallery,
        highlights: highlightsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        is_featured: Boolean(editing.is_featured),
        is_visible: editing.is_visible ?? true,
        status: (editing.status || "draft") as ContentStatus,
        sort_order: editing.sort_order ?? games.length + 1,
      });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) window.location.reload();
    });
  };

  const remove = (id: string) => {
    if (!confirm("حذف هذه اللعبة؟")) return;
    startTransition(async () => {
      const res = await deleteGameAction(id);
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) setGames((prev) => prev.filter((g) => g.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">إدارة الألعاب</h1>
          <p className="text-sm text-slate-400 mt-1">
            أضف ألعاب الاستديو مع صورة الغلاف، المنصة، الرابط، ومعرض الصور.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEdit({
              title: "",
              slug: "",
              short_description: "",
              full_description: "",
              platform: "PC",
              genre: "",
              release_status: "قيد التطوير",
              external_url: "",
              cover_url: "",
              gallery: [],
              highlights: [],
              is_featured: false,
              is_visible: true,
              status: "draft",
              sort_order: games.length + 1,
            })
          }
          className="btn-primary text-sm py-2.5 px-4 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة لعبة</span>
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
              {editing.id ? `تعديل: ${editing.title}` : "لعبة جديدة"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="اسم اللعبة"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="رابط مخصص (slug) بالإنجليزي"
              dir="ltr"
              value={editing.slug || ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="المنصة (مثال: PC / PS5)"
              value={editing.platform || ""}
              onChange={(e) => setEditing({ ...editing, platform: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="التصنيف (مثال: أكشن قصصي)"
              value={editing.genre || ""}
              onChange={(e) => setEditing({ ...editing, genre: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              placeholder="حالة الإطلاق (مثال: قيد التطوير / متوفرة)"
              value={editing.release_status || ""}
              onChange={(e) => setEditing({ ...editing, release_status: e.target.value })}
              className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <select
              value={editing.status || "draft"}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as ContentStatus })
              }
              className="rounded-xl bg-[#0e1428] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="draft">مسودة (معاينة قبل النشر)</option>
              <option value="published">منشور</option>
            </select>
            <input
              placeholder="رابط اللعبة الخارجي (Steam / Itch / YouTube...)"
              dir="ltr"
              value={editing.external_url || ""}
              onChange={(e) => setEditing({ ...editing, external_url: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="وصف مختصر يظهر في البطاقة"
              value={editing.short_description || ""}
              onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={4}
              placeholder="وصف تفصيلي يظهر في صفحة اللعبة"
              value={editing.full_description || ""}
              onChange={(e) => setEditing({ ...editing, full_description: e.target.value })}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="أبرز المميزات (سطر لكل ميزة)"
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <ImageUploader
            label="صورة غلاف اللعبة"
            value={editing.cover_url || ""}
            onChange={(url) => setEditing({ ...editing, cover_url: url })}
            folder="games"
          />

          <div className="space-y-3 border-t border-white/10 pt-4">
            <h3 className="text-sm font-bold text-white">معرض صور اللعبة</h3>
            <ImageUploader
              label="إضافة صورة للمعرض"
              value={newGalleryUrl}
              onChange={setNewGalleryUrl}
              folder="games-gallery"
            />
            <div className="flex gap-2">
              <input
                placeholder="تعليق اختياري للصورة"
                value={newGalleryCaption}
                onChange={(e) => setNewGalleryCaption(e.target.value)}
                className="flex-1 rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={addGalleryItem}
                className="btn-secondary text-xs py-2 px-4 cursor-pointer"
              >
                إضافة للمعرض
              </button>
            </div>
            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {gallery.map((item, idx) => (
                  <div
                    key={item.url + idx}
                    className="relative rounded-xl overflow-hidden border border-white/10 bg-black/30"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.caption || ""} className="w-full h-24 object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setGallery((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/80 text-red-300 flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={save} disabled={isPending} className="btn-primary text-xs py-2.5 px-5 cursor-pointer">
              حفظ اللعبة
            </button>
            <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2.5 px-5 cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {games.length === 0 ? (
        <div className="hud-card rounded-2xl p-10 text-center text-sm text-slate-400">
          لا توجد ألعاب بعد. اضغط «إضافة لعبة» لإضافة أول مشروع.
        </div>
      ) : (
        <div className="space-y-2.5">
          {games.map((game, idx) => (
            <div
              key={game.id}
              className="hud-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {game.cover_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={game.cover_url} alt={game.title} className="w-16 h-12 rounded-xl object-cover shrink-0" />
                ) : (
                  <div className="w-16 h-12 rounded-xl bg-white/5 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white truncate">{game.title}</span>
                    {game.status === "draft" && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-200">
                        مسودة
                      </span>
                    )}
                    {!game.is_visible && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-600/30 text-slate-300">
                        مخفية
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {game.platform} • {game.release_status}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button onClick={() => move(idx, -1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button onClick={() => move(idx, 1)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button onClick={() => toggle(game)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                  {game.is_visible ? <Eye className="w-4 h-4 accent-text" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(game)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => remove(game.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
