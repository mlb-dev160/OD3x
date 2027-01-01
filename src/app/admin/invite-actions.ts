"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface InviteActionResult {
  ok: boolean;
  message: string;
  code?: string;
}

function generateInviteCode(): string {
  const part1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const part2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `OD3X-${part1}-${part2}`;
}

export async function createInviteCodeAction(
  note: string,
  role: "owner" | "editor" | "games" = "editor"
): Promise<InviteActionResult> {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase غير مُعدّ." };

  const safeRole =
    role === "owner" || role === "games" ? role : "editor";
  const code = generateInviteCode();
  const { error } = await supabase.from("admin_invites").insert({
    code,
    note: note.trim().slice(0, 120),
    role: safeRole,
    created_by: admin.userId,
  });

  if (error) {
    return {
      ok: false,
      message:
        "تعذر إنشاء الرمز. تأكد أنك شغّلت ملف supabase/migrations/0002_admin_invites.sql في Supabase.",
    };
  }

  revalidatePath("/admin/admins");
  return { ok: true, message: "تم إنشاء رمز الدعوة لمرة واحدة.", code };
}

export async function deleteInviteCodeAction(
  id: string
): Promise<InviteActionResult> {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase غير مُعدّ." };

  const { error } = await supabase.from("admin_invites").delete().eq("id", id);
  if (error) return { ok: false, message: "تعذر حذف الرمز." };

  revalidatePath("/admin/admins");
  return { ok: true, message: "تم حذف رمز الدعوة." };
}

export async function removeAdminAction(
  userId: string
): Promise<InviteActionResult> {
  const admin = await requireAdmin();
  if (admin.userId === userId) {
    return { ok: false, message: "لا يمكنك حذف نفسك من الإدارة." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase غير مُعدّ." };

  const { error } = await supabase
    .from("admins")
    .delete()
    .eq("user_id", userId);

  if (error) return { ok: false, message: "تعذر إزالة الأدمن." };

  revalidatePath("/admin/admins");
  return { ok: true, message: "تمت إزالة صلاحية الأدمن." };
}

export async function loginWithInviteAction(
  _prevState: { ok?: boolean; message?: string } | null,
  formData: FormData
): Promise<{ ok?: boolean; message?: string }> {
  try {
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const inviteCode = String(formData.get("invite_code") || "").trim();

    if (!email || !password) {
      return { ok: false, message: "أدخل البريد الإلكتروني وكلمة المرور." };
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { ok: false, message: "Supabase غير مُعدّ بعد." };
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      if (!inviteCode) {
        return { ok: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
      }

      // إذا لم يكن الحساب موجوداً ومعه رمز دعوة: ننشئ له الحساب تلقائياً ثم نفعّل الرمز
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError || !signUpData.user) {
        return {
          ok: false,
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة، أو تعذر إنشاء الحساب الجديد.",
        };
      }

      if (!signUpData.session) {
        return {
          ok: false,
          message:
            "تم إنشاء الحساب. فعّل تأكيد الإيميل أو أوقف خيار Confirm email في Supabase ثم سجّل دخولك بالرمز.",
        };
      }
    }

    const existingAdmin = await getAdminSession();
    if (existingAdmin) {
      return { ok: true };
    }

    if (inviteCode) {
      const { data: redeemed, error: rpcError } = await supabase.rpc(
        "redeem_admin_invite",
        { invite_code: inviteCode }
      );

      if (!rpcError && redeemed === true) {
        return { ok: true };
      }

      await supabase.auth.signOut();
      return {
        ok: false,
        message: "رمز الدعوة غير صحيح أو تم استخدامه مسبقاً.",
      };
    }

    await supabase.auth.signOut();
    return {
      ok: false,
      message:
        "هذا الحساب لا يملك صلاحية الأدمن. أدخل رمز دعوة لمرة واحدة أو اطلب من المالك إضافتك.",
    };
  } catch {
    return {
      ok: false,
      message: "حدث خطأ غير متوقع أثناء تسجيل الدخول. تأكد من صحة البيانات وحاول مرة أخرى.",
    };
  }
}
