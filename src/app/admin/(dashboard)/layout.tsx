import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { DEFAULT_SETTINGS } from "@/lib/default-data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  let brandName = DEFAULT_SETTINGS.brand_name;
  if (supabase) {
    const { data } = await supabase
      .from("site_settings")
      .select("brand_name")
      .eq("id", 1)
      .maybeSingle();
    if (data?.brand_name) brandName = data.brand_name;
  }

  return (
    <AdminShell adminEmail={session.email} brandName={brandName}>
      {children}
    </AdminShell>
  );
}
