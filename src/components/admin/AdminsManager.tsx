"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  createInviteCodeAction,
  deleteInviteCodeAction,
  removeAdminAction,
} from "@/app/admin/invite-actions";

interface AdminRow {
  user_id: string;
  email: string;
  display_name: string;
  role?: string;
  created_at: string;
}

interface InviteRow {
  id: string;
  code: string;
  note: string;
  role?: string;
  used_by_email: string | null;
  used_at: string | null;
  created_at: string;
}

const ROLE_LABELS: Record<string, string> = {
  owner: "مالك (كامل الصلاحيات)",
  editor: "محرر (محتوى الموقع)",
  games: "مسؤول ألعاب",
};

export function AdminsManager({
  admins,
  invites,
  currentUserId,
}: {
  admins: AdminRow[];
  invites: InviteRow[];
  currentUserId: string;
}) {
  const [note, setNote] = useState("");
  const [role, setRole] = useState<"owner" | "editor" | "games">("editor");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await createInviteCodeAction(note, role);
      setMessage({ ok: res.ok, text: res.message });
      if (res.ok) setNote("");
    });
  };

  const handleDeleteInvite = (id: string) => {
    setMessage(null);
    startTransition(async () => {
      const res = await deleteInviteCodeAction(id);
      setMessage({ ok: res.ok, text: res.message });
    });
  };

  const handleRemoveAdmin = (userId: string) => {
    setMessage(null);
    startTransition(async () => {
      const res = await removeAdminAction(userId);
      setMessage({ ok: res.ok, text: res.message });
    });
  };

  const handleCopy = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">الأدمن ورموز الدعوة</h1>
        <p className="text-sm text-slate-400 mt-1">
          أنشئ رمز دعوة لمرة واحدة وأرسله لأي شخص تريده أن يدخل لوحة الأدمن بعد تسجيل حسابه في Supabase.
        </p>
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

      {/* توليد رمز دعوة جديد */}
      <form
        onSubmit={handleCreateInvite}
        className="hud-card rounded-2xl p-6 space-y-4 border border-white/10"
      >
        <div className="flex items-center gap-2 text-white font-bold">
          <KeyRound className="w-5 h-5 accent-text" />
          <h2>توليد رمز دعوة لمرة واحدة</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ملاحظة اختيارية (مثال: للمطور أحمد)"
            className="flex-1 rounded-xl bg-white/[0.05] border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[color:var(--accent-hex)]"
          />
          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as "owner" | "editor" | "games")
            }
            className="rounded-xl bg-[#0d1224] border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[color:var(--accent-hex)]"
          >
            <option value="owner">مالك (كامل الصلاحيات)</option>
            <option value="editor">محرر (محتوى الموقع)</option>
            <option value="games">مسؤول ألعاب فقط</option>
          </select>
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{isPending ? "جاري الإنشاء..." : "إنشاء رمز دعوة"}</span>
          </button>
        </div>
      </form>

      {/* قائمة رموز الدعوة */}
      <div className="hud-card rounded-2xl p-6 space-y-4 border border-white/10">
        <h2 className="text-lg font-bold text-white">رموز الدعوة ({invites.length})</h2>
        {invites.length === 0 ? (
          <p className="text-sm text-slate-400">لا توجد رموز دعوة حالياً.</p>
        ) : (
          <div className="space-y-2.5">
            {invites.map((inv) => {
              const used = Boolean(inv.used_at);
              return (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <code
                        dir="ltr"
                        className="text-sm font-bold tracking-wider accent-text bg-black/30 px-2.5 py-1 rounded-lg"
                      >
                        {inv.code}
                      </code>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                          used
                            ? "bg-slate-500/20 text-slate-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {used ? "مُستخدم" : "متاح لمرة واحدة"}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.08] text-slate-200">
                        {ROLE_LABELS[inv.role || "editor"] || inv.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {inv.note || "بدون ملاحظة"}
                      {used && inv.used_by_email ? ` • استُخدم بواسطة ${inv.used_by_email}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!used && (
                      <button
                        type="button"
                        onClick={() => handleCopy(inv.id, inv.code)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] text-white hover:bg-white/[0.12] transition cursor-pointer"
                      >
                        {copiedId === inv.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === inv.id ? "تم النسخ" : "نسخ"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteInvite(inv.id)}
                      disabled={isPending}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/15 transition cursor-pointer"
                      title="حذف الرمز"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* قائمة الأدمن الحاليين */}
      <div className="hud-card rounded-2xl p-6 space-y-4 border border-white/10">
        <div className="flex items-center gap-2 text-white font-bold">
          <ShieldCheck className="w-5 h-5 accent-text" />
          <h2>الأدمن الحاليون ({admins.length})</h2>
        </div>

        <div className="space-y-2.5">
          {admins.map((a) => (
            <div
              key={a.user_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {a.display_name || "Admin"}
                  {a.user_id === currentUserId && (
                    <span className="ms-2 text-[11px] accent-text font-normal">(أنت)</span>
                  )}
                </p>
                <p className="text-xs text-slate-400" dir="ltr">
                  {a.email}
                </p>
              </div>
              {a.user_id !== currentUserId && (
                <button
                  type="button"
                  onClick={() => handleRemoveAdmin(a.user_id)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/15 text-red-200 hover:bg-red-500/25 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>إزالة</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
