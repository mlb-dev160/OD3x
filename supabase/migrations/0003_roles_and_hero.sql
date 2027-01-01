-- ============================================================================
-- OD3x Studio — Invite Roles + Custom Hero Media
-- شغّل هذا الملف في Supabase Dashboard > SQL Editor
-- ============================================================================

alter table public.admins
  add column if not exists role text not null default 'owner'
  check (role in ('owner', 'editor', 'games'));

alter table public.admin_invites
  add column if not exists role text not null default 'editor'
  check (role in ('owner', 'editor', 'games'));

alter table public.site_settings
  add column if not exists hero_media_url text not null default '';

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
  v_role text;
begin
  if v_uid is null then
    return false;
  end if;

  select email into v_email
  from auth.users
  where id = v_uid;

  select id, role into v_invite_id, v_role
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

  insert into public.admins (user_id, email, display_name, role)
  values (
    v_uid,
    coalesce(v_email, 'invited-admin'),
    split_part(coalesce(v_email, 'Admin'), '@', 1),
    coalesce(v_role, 'editor')
  )
  on conflict (user_id) do update
    set role = excluded.role;

  return true;
end;
$$;

grant execute on function public.redeem_admin_invite(text) to authenticated;
