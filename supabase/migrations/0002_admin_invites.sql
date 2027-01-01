-- ============================================================================
-- OD3x Studio — One-Time Admin Invite Codes
-- شغّل هذا الملف في Supabase Dashboard > SQL Editor
-- ============================================================================

create table if not exists public.admin_invites (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  note text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  used_by uuid references auth.users (id) on delete set null,
  used_by_email text,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.admin_invites enable row level security;

drop policy if exists "admin_invites_admin_all" on public.admin_invites;
create policy "admin_invites_admin_all"
  on public.admin_invites
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- دالة تفعيل رمز الدعوة لمرة واحدة لأي مستخدم مسجّل دخول في Supabase Auth
create or replace function public.redeem_admin_invite(invite_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_invite_id uuid;
begin
  if v_uid is null then
    return false;
  end if;

  select email into v_email
  from auth.users
  where id = v_uid;

  select id into v_invite_id
  from public.admin_invites
  where upper(code) = upper(trim(invite_code))
    and used_at is null
  for update;

  if v_invite_id is null then
    return false;
  end if;

  update public.admin_invites
  set
    used_by = v_uid,
    used_by_email = v_email,
    used_at = now()
  where id = v_invite_id;

  insert into public.admins (user_id, email, display_name)
  values (v_uid, coalesce(v_email, 'invited-admin'), split_part(coalesce(v_email, 'Admin'), '@', 1))
  on conflict (user_id) do nothing;

  return true;
end;
$$;

grant execute on function public.redeem_admin_invite(text) to authenticated;
