import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminsManager } from "@/components/admin/AdminsManager";

export const dynamic = "force-dynamic";

export default async function AdminAdminsPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [adminsRes, invitesRes] = supabase
    ? await Promise.all([
        supabase
          .from("admins")
          .select("user_id, email, display_name, role, created_at")
          .order("created_at", { ascending: true }),
        supabase
          .from("admin_invites")
          .select("id, code, note, role, used_by_email, used_at, created_at")
          .order("created_at", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <AdminsManager
      admins={adminsRes.data || []}
      invites={invitesRes.data || []}
      currentUserId={admin.userId}
    />
  );
}
