-- ============================================================================
-- OD3x Studio — Database Schema & Row Level Security (Supabase / PostgreSQL)
-- شغّل هذا الملف في Supabase Dashboard > SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. جدول الأدمن ودالة التحقق من الصلاحيات (الصلاحية تُفرض في قاعدة البيانات)
-- ----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text not null default 'Admin',
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

drop policy if exists "admins_select_own" on public.admins;
create policy "admins_select_own"
  on public.admins
  for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins_manage_only_admin" on public.admins;
create policy "admins_manage_only_admin"
  on public.admins
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- دالة تحديث updated_at تلقائياً
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. إعدادات الموقع العامة (المنشورة) + جدول المسودة للمعاينة قبل النشر
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  brand_name text not null default 'OD3x Studio',
  tagline text not null default 'ألعاب قصصية فردية بروح عربية وتصميم ثلاثي الأبعاد',
  bg_color text not null default '#090c18',
  accent_color text not null default '#55e0ff',
  logo_url text not null default '/images/logo-full-sm.webp',
  mark_url text not null default '/images/mark.webp',
  banner_url text not null default '/images/banner.webp',
  cover_url text not null default '/images/cover.webp',
  preloader_text text not null default 'جاري تجهيز العالم',
  about_bio text not null default '',
  about_vision text not null default '',
  contact_title text not null default 'هل لديك فكرة لعبة أو تعاون؟',
  contact_subtitle text not null default 'تواصل معنا عبر ديسكورد أو تابع آخر التطورات عبر حسابات الاستديو الرسمية.',
  contact_cta_label text not null default 'انضم إلى ديسكورد',
  contact_cta_url text not null default 'https://discord.com/invite/dVjujKcaEt',
  footer_text text not null default '© 2027 OD3x Studio — جميع الحقوق محفوظة.',
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings_draft (
  id int primary key default 1 check (id = 1),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.site_settings_draft enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "site_settings_draft_admin_only" on public.site_settings_draft;
create policy "site_settings_draft_admin_only"
  on public.site_settings_draft for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. الصفحات (إظهار / إخفاء / ترتيب)
-- ----------------------------------------------------------------------------
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  href text not null,
  description text not null default '',
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.pages enable row level security;

drop policy if exists "pages_public_read" on public.pages;
create policy "pages_public_read"
  on public.pages for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "pages_admin_write" on public.pages;
create policy "pages_admin_write"
  on public.pages for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. الأقسام (محتوى قابل للتعديل والإخفاء والترتيب لكل صفحة)
-- ----------------------------------------------------------------------------
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null references public.pages (slug) on delete cascade,
  section_key text not null,
  eyebrow text not null default '',
  title text not null,
  subtitle text not null default '',
  body text not null default '',
  cta_primary_label text not null default '',
  cta_primary_href text not null default '',
  cta_secondary_label text not null default '',
  cta_secondary_href text not null default '',
  meta jsonb not null default '{}'::jsonb,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  unique (page_slug, section_key)
);

alter table public.sections enable row level security;

drop policy if exists "sections_public_read" on public.sections;
create policy "sections_public_read"
  on public.sections for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "sections_admin_write" on public.sections;
create policy "sections_admin_write"
  on public.sections for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. الألعاب (أعمالنا) — تبدأ فارغة ليملأها الأدمن بدون بيانات وهمية
-- ----------------------------------------------------------------------------
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null default '',
  full_description text not null default '',
  platform text not null default '',
  genre text not null default '',
  release_status text not null default 'قيد التطوير',
  external_url text not null default '',
  cover_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.games enable row level security;

drop policy if exists "games_public_read" on public.games;
create policy "games_public_read"
  on public.games for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "games_admin_write" on public.games;
create policy "games_admin_write"
  on public.games for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. الفاوندرز (الفريق)
-- ----------------------------------------------------------------------------
create table if not exists public.founders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  socials jsonb not null default '[]'::jsonb,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.founders enable row level security;

drop policy if exists "founders_public_read" on public.founders;
create policy "founders_public_read"
  on public.founders for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "founders_admin_write" on public.founders;
create policy "founders_admin_write"
  on public.founders for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. الحسابات الرسمية (Social Links)
-- ----------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  handle text not null default '',
  url text not null,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.social_links enable row level security;

drop policy if exists "social_links_public_read" on public.social_links;
create policy "social_links_public_read"
  on public.social_links for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "social_links_admin_write" on public.social_links;
create policy "social_links_admin_write"
  on public.social_links for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. الأسئلة الشائعة (FAQ)
-- ----------------------------------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'عام',
  question text not null,
  answer text not null,
  is_visible boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

drop policy if exists "faqs_public_read" on public.faqs;
create policy "faqs_public_read"
  on public.faqs for select
  using ((is_visible = true and status = 'published') or public.is_admin());

drop policy if exists "faqs_admin_write" on public.faqs;
create policy "faqs_admin_write"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Triggers للتحديث التلقائي لحقل updated_at
-- ----------------------------------------------------------------------------
drop trigger if exists trg_site_settings_updated on public.site_settings;
create trigger trg_site_settings_updated before update on public.site_settings
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_site_settings_draft_updated on public.site_settings_draft;
create trigger trg_site_settings_draft_updated before update on public.site_settings_draft
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_pages_updated on public.pages;
create trigger trg_pages_updated before update on public.pages
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_sections_updated on public.sections;
create trigger trg_sections_updated before update on public.sections
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_games_updated on public.games;
create trigger trg_games_updated before update on public.games
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_founders_updated on public.founders;
create trigger trg_founders_updated before update on public.founders
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_social_links_updated on public.social_links;
create trigger trg_social_links_updated before update on public.social_links
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_faqs_updated on public.faqs;
create trigger trg_faqs_updated before update on public.faqs
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 9. دالة نشر كل المسودات دفعة واحدة (مقتصرة على الأدمن)
-- ----------------------------------------------------------------------------
create or replace function public.publish_all_drafts()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  draft_data jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  select payload into draft_data
  from public.site_settings_draft
  where id = 1;

  if draft_data is not null and draft_data <> '{}'::jsonb then
    update public.site_settings
    set
      brand_name = coalesce(draft_data->>'brand_name', brand_name),
      tagline = coalesce(draft_data->>'tagline', tagline),
      bg_color = coalesce(draft_data->>'bg_color', bg_color),
      accent_color = coalesce(draft_data->>'accent_color', accent_color),
      logo_url = coalesce(draft_data->>'logo_url', logo_url),
      mark_url = coalesce(draft_data->>'mark_url', mark_url),
      banner_url = coalesce(draft_data->>'banner_url', banner_url),
      cover_url = coalesce(draft_data->>'cover_url', cover_url),
      preloader_text = coalesce(draft_data->>'preloader_text', preloader_text),
      about_bio = coalesce(draft_data->>'about_bio', about_bio),
      about_vision = coalesce(draft_data->>'about_vision', about_vision),
      contact_title = coalesce(draft_data->>'contact_title', contact_title),
      contact_subtitle = coalesce(draft_data->>'contact_subtitle', contact_subtitle),
      contact_cta_label = coalesce(draft_data->>'contact_cta_label', contact_cta_label),
      contact_cta_url = coalesce(draft_data->>'contact_cta_url', contact_cta_url),
      footer_text = coalesce(draft_data->>'footer_text', footer_text)
    where id = 1;

    delete from public.site_settings_draft where id = 1;
  end if;

  update public.pages set status = 'published' where status = 'draft';
  update public.sections set status = 'published' where status = 'draft';
  update public.games set status = 'published' where status = 'draft';
  update public.founders set status = 'published' where status = 'draft';
  update public.social_links set status = 'published' where status = 'draft';
  update public.faqs set status = 'published' where status = 'draft';
end;
$$;

-- ----------------------------------------------------------------------------
-- 10. Storage Bucket لرفع الصور مع سياسات صلاحيات صارمة
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/webp', 'image/png', 'image/jpeg', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. بيانات مبدئية نظيفة (بدون ألعاب أو أرقام أو تقييمات وهمية)
-- ----------------------------------------------------------------------------
insert into public.site_settings (id) values (1)
on conflict (id) do nothing;

insert into public.pages (slug, title, href, description, is_visible, status, sort_order) values
  ('home', 'الرئيسية', '/', 'الصفحة الرئيسية لاستديو OD3x Studio', true, 'published', 1),
  ('games', 'أعمالنا', '/games', 'معرض ألعاب ومشاريع الاستديو', true, 'published', 2),
  ('social', 'Social', '/social', 'الحسابات الرسمية لاستديو OD3x Studio', true, 'published', 3),
  ('team', 'الفريق', '/team', 'المؤسسون والمطورون في فريق OD3x Studio', true, 'published', 4),
  ('about', 'من نحن', '/about', 'التعريف بالاستديو والمؤسسين والحسابات الرسمية', true, 'published', 5)
on conflict (slug) do nothing;

insert into public.sections (page_slug, section_key, eyebrow, title, subtitle, body, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, meta, is_visible, status, sort_order) values
  ('home', 'hero', 'استديو تصميم ألعاب مستقل', 'نصنع عوالم تُروى… لا تُنسى', 'OD3x Studio استديو مستقل يصمّم تجارب لعب قصصية فردية بلمسة سينمائية وإخراج بصري ثلاثي الأبعاد.', '', 'استعرض أعمالنا', '/games', 'انضم لمجتمعنا', 'https://discord.com/invite/dVjujKcaEt', '{"badge_status":"قيد البناء"}', true, 'published', 1),
  ('home', 'process', 'منهجية العمل', 'كيف تتحول الفكرة إلى لعبة', 'ثلاث مراحل واضحة تبني العالم من أول سطر قصة حتى لحظة التجربة.', '', '', '', '', '', '{"steps":[{"number":"01","title":"الفكرة وبناء العالم","description":"نرسم ملامح القصة والشخصيات والهوية البصرية قبل كتابة أي سطر برمجي."},{"number":"02","title":"النموذج الأولي والتجربة","description":"نختبر ميكانيكيات اللعب والإيقاع والأداء لضمان إحساس تحكم سلس وممتع."},{"number":"03","title":"الصقل والإطلاق","description":"نهتم بالتفاصيل الصوتية والبصرية والإضاءة حتى تظهر اللعبة بأفضل صورة."}]}', true, 'published', 2),
  ('home', 'services', 'تخصصنا', 'ما نركّز عليه في OD3x Studio', 'كل مشروع يمر بعناية فنية وتقنية تضع اللاعب في قلب التجربة.', '', '', '', '', '', '{"items":[{"icon":"gamepad","title":"تصميم ألعاب فردية","description":"ميكانيكيات لعب مركّزة وتجارب مصممة لتمنح اللاعب ارتباطاً حقيقياً بالعالم."},{"icon":"book","title":"السرد وبناء القصص","description":"حبكات متماسكة وحوارات عميقة تحمل هوية مميزة وشخصيات لا تُنسى."},{"icon":"box","title":"إخراج بصري ثلاثي الأبعاد","description":"بيئات غنية وإضاءة درامية تخدم أجواء القصة وتحافظ على سلاسة الأداء."},{"icon":"sparkles","title":"واجهات وتجربة مستخدم","description":"واجهات ألعاب نظيفة مستوحاة من أسلوب HUD العصري بدون تشتيت."}]}', true, 'published', 3),
  ('home', 'latest_games', 'أعمالنا', 'أحدث مشاريع الاستديو', 'كل لعبة جديدة تُضاف وتُحدَّث مباشرة من لوحة التحكم.', '', 'عرض جميع الأعمال', '/games', '', '', '{}', true, 'published', 4),
  ('home', 'faq', 'الأسئلة الشائعة', 'إجابات سريعة قبل أن تتواصل معنا', 'يمكنك تعديل هذه الأسئلة أو إخفاء القسم بالكامل من لوحة الأدمن.', '', '', '', '', '', '{}', true, 'published', 5),
  ('home', 'cta', 'تواصل معنا', 'هل لديك فكرة لعبة أو تعاون؟', 'تواصل معنا عبر ديسكورد أو تابع آخر التطورات عبر حسابات الاستديو الرسمية.', '', 'انضم إلى ديسكورد', 'https://discord.com/invite/dVjujKcaEt', 'تعرّف علينا', '/about', '{}', true, 'published', 6)
on conflict (page_slug, section_key) do nothing;

insert into public.founders (name, role, bio, avatar_url, socials, is_visible, status, sort_order) values
  (
    'od3x',
    'المؤسس ومخرج الألعاب',
    '',
    '/images/mark.webp',
    '[{"platform":"x","label":"X","url":"https://x.com/od3xstudio"},{"platform":"youtube","label":"يوتيوب","url":"https://youtube.com/@OD3xStudio"},{"platform":"kick","label":"كيك","url":"https://kick.com/ve-0"},{"platform":"discord","label":"ديسكورد","url":"https://discord.com/invite/dVjujKcaEt"}]'::jsonb,
    true,
    'published',
    1
  )
on conflict do nothing;

insert into public.social_links (platform, label, handle, url, is_visible, status, sort_order) values
  ('x', 'X (تويتر)', '@od3xstudio', 'https://x.com/od3xstudio', true, 'published', 1),
  ('youtube', 'يوتيوب', '@OD3xStudio', 'https://youtube.com/@OD3xStudio', true, 'published', 2),
  ('kick', 'كيك', 've-0', 'https://kick.com/ve-0', true, 'published', 3),
  ('discord', 'ديسكورد', 'مجتمع OD3x', 'https://discord.com/invite/dVjujKcaEt', true, 'published', 4)
on conflict do nothing;

insert into public.faqs (category, question, answer, is_visible, status, sort_order) values
  ('عام', 'ما هو OD3x Studio؟', 'استديو تصميم ألعاب مستقل يركّز على صناعة ألعاب قصصية فردية بهوية بصرية ثلاثية الأبعاد وتفاصيل سينمائية. يمكنك تحديث هذا النص من لوحة الأدمن.', true, 'published', 1),
  ('عام', 'أين يمكنني متابعة أخبار التطوير؟', 'نشارك التحديثات واللقطات الجديدة عبر ديسكورد وحساباتنا الرسمية على X ويوتيوب وكيك.', true, 'published', 2),
  ('الألعاب', 'هل توجد ألعاب منشورة حالياً؟', 'ستُعرض كل الألعاب هنا فور إضافتها ونشرها من لوحة التحكم، مع صفحة تفاصيل ومعرض صور لكل مشروع.', true, 'published', 3),
  ('التواصل', 'كيف يمكنني التعاون أو التواصل مع الاستديو؟', 'انضم إلى سيرفر ديسكورد الرسمي وتواصل مباشرة مع الفريق، أو راسلنا عبر حساب X الرسمي.', true, 'published', 4)
on conflict do nothing;
