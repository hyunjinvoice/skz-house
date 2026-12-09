-- ============================================================================
--  승민의 인생네컷 0922 · Supabase 스키마 (테이블 접두어 sm_)
--  · 이 방의 사이트는 아직 브라우저 저장(localStorage) 방식으로 동작합니다.
--    여기 스키마는 나중에 DB 연결 코드를 붙일 때 쓰는 준비본입니다.
--  · 다른 방과 테이블 이름이 겹치지 않게 sm_ 접두어를 씁니다.
--  전체 8개 방을 한 번에 만들려면 downloads/skz_house_supabase_setup.sql 을 쓰세요.
-- ============================================================================
create table if not exists sm_site_config (
  id          int primary key default 1,
  menu        jsonb not null default '{}'::jsonb,   -- { make: {icon,label,desc,sub}, ... }
  views       jsonb not null default '{}'::jsonb,   -- { make: {eyebrow,title,desc}, ... }
  admin_pw_hash text,
  updated_at  timestamptz not null default now()
);
insert into sm_site_config (id, admin_pw_hash)
values (1, encode(sha256(convert_to('3311','UTF8')),'hex'))
on conflict (id) do nothing;

-- 관리자 비밀번호를 바꾸려면:
-- update sm_site_config set admin_pw_hash = encode(sha256(convert_to('새비번','UTF8')),'hex') where id = 1;

-- ── 2. 게시글 (갤러리 · 직캠 · 플리 · 특전) ──────────────────────────────
create table if not exists sm_posts (
  id          uuid primary key default gen_random_uuid(),
  section     text not null check (section in ('gallery','cams','playlist','perksPhone','perksTablet')),
  ord         int  not null default 0,
  title       text default '',
  src         text default '',      -- 이미지 URL 또는 idb:// 업로드 사진
  file        text default '',
  desc_text   text default '',
  note        text default '',
  youtube_id  text default '',
  search_url  text default '',
  created_at  timestamptz not null default now()
);
create index if not exists sm_posts_section_idx on sm_posts (section, ord);

-- ── 3. 방명록 (여우 말풍선) ──────────────────────────────────────────────
create table if not exists sm_guestbook (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 16),
  body        text not null check (char_length(body) between 1 and 200),
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists sm_guestbook_time_idx on sm_guestbook (created_at desc);

-- ── 4. 템플릿 자랑존 ────────────────────────────────────────────────────
create table if not exists sm_zone (
  id          uuid primary key default gen_random_uuid(),
  nick        text not null check (char_length(nick) between 1 and 16),
  comment     text default '' check (char_length(comment) <= 60),
  pw_hash     text not null,          -- 4자리 비밀번호 해시 (앱에서 sha256)
  image_url   text not null,          -- Supabase Storage 또는 외부 URL
  thumb_url   text default '',
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists sm_zone_time_idx on sm_zone (created_at desc);

-- ── 5. 하트 ─────────────────────────────────────────────────────────────
create table if not exists sm_zone_likes (
  zone_id     uuid not null references sm_zone(id) on delete cascade,
  device_id   text not null,
  created_at  timestamptz not null default now(),
  primary key (zone_id, device_id)
);

-- ── 6. 나눔존 ───────────────────────────────────────────────────────────
create table if not exists sm_share (
  id          uuid primary key default gen_random_uuid(),
  nick        text not null,
  title       text not null,
  give        text default '',
  body        text default '',
  contact     jsonb not null default '{}'::jsonb,   -- {instagram, x, threads}
  photos      jsonb not null default '[]'::jsonb,   -- 나눔 물품 사진 URL 최대 3장 ["https://...", ...]
  pw_hash     text not null,
  status      text not null default 'pending' check (status in ('pending','approved','closed')),
  sample      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists sm_share_status_idx on sm_share (status, created_at desc);

-- ── 7. 신고 ─────────────────────────────────────────────────────────────
create table if not exists sm_reports (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('wall','zone','share')),
  target_id   uuid not null,
  label       text default '',
  reason      text default '',
  created_at  timestamptz not null default now()
);

-- ── 8. 업로드 사진 (IndexedDB 대신 쓸 때) ───────────────────────────────
create table if not exists sm_media (
  id          uuid primary key default gen_random_uuid(),
  path        text not null,       -- Storage 경로
  name        text default '',
  created_at  timestamptz not null default now()
);

-- ============================================================================
--  RLS : 읽기는 모두, 쓰기는 아래 RPC(관리자 비밀번호 검증)로만
-- ============================================================================
alter table sm_site_config enable row level security;
alter table sm_posts       enable row level security;
alter table sm_guestbook   enable row level security;
alter table sm_zone        enable row level security;
alter table sm_zone_likes  enable row level security;
alter table sm_share       enable row level security;
alter table sm_reports     enable row level security;
alter table sm_media       enable row level security;

drop policy if exists "public read config"  on sm_site_config;
create policy "public read config" on sm_site_config for select using (true);

drop policy if exists "public read posts"   on sm_posts;
create policy "public read posts" on sm_posts for select using (true);

drop policy if exists "public read guest"   on sm_guestbook;
create policy "public read guest" on sm_guestbook for select using (hidden = false);

drop policy if exists "public read zone"    on sm_zone;
create policy "public read zone" on sm_zone for select using (hidden = false);

drop policy if exists "public read likes"   on sm_zone_likes;
create policy "public read likes" on sm_zone_likes for select using (true);

drop policy if exists "public read share"   on sm_share;
create policy "public read share" on sm_share for select using (status in ('approved','closed'));

-- ============================================================================
--  RPC — 방문자용
-- ============================================================================
create or replace function sm_guestbook_add(p_name text, p_body text)
returns sm_guestbook language sql security definer set search_path = public as $$
  insert into sm_guestbook (name, body)
  values (left(p_name, 16), left(p_body, 200))
  returning *;
$$;

create or replace function sm_zone_add(p_nick text, p_comment text, p_pw_hash text, p_image_url text, p_thumb_url text)
returns sm_zone language sql security definer set search_path = public as $$
  insert into sm_zone (nick, comment, pw_hash, image_url, thumb_url)
  values (left(p_nick,16), left(coalesce(p_comment,''),60), p_pw_hash, p_image_url, coalesce(p_thumb_url,''))
  returning *;
$$;

create or replace function sm_zone_like(p_zone uuid, p_device text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into sm_zone_likes (zone_id, device_id) values (p_zone, p_device)
  on conflict do nothing;
  select count(*) into n from sm_zone_likes where zone_id = p_zone;
  return n;
end $$;

create or replace function sm_share_add(p_nick text, p_title text, p_give text, p_body text, p_contact jsonb, p_pw_hash text, p_photos jsonb default '[]'::jsonb)
returns sm_share language sql security definer set search_path = public as $$
  insert into sm_share (nick, title, give, body, contact, photos, pw_hash, status)
  values (left(p_nick,16), left(p_title,60), left(coalesce(p_give,''),40), left(coalesce(p_body,''),400), p_contact, coalesce(p_photos,'[]'::jsonb), p_pw_hash, 'pending')
  returning *;
$$;

-- 이미 만든 테이블에 사진 컬럼만 추가할 때:
-- alter table sm_share add column if not exists photos jsonb not null default '[]'::jsonb;

create or replace function sm_share_close(p_id uuid, p_pw_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update sm_share set status = 'closed'
   where id = p_id and pw_hash = p_pw_hash and status = 'approved';
  return found;
end $$;

-- ============================================================================
--  RPC — 관리자 (비밀번호 검증)
-- ============================================================================
create or replace function sm_admin_check(p_pw text)
returns boolean language sql security definer set search_path = public as $$
  select encode(sha256(convert_to(p_pw,'UTF8')),'hex') = admin_pw_hash from sm_site_config where id = 1;
$$;

create or replace function sm_admin_config_save(p_pw text, p_menu jsonb, p_views jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  update sm_site_config set menu = p_menu, views = p_views, updated_at = now() where id = 1;
  return true;
end $$;

create or replace function sm_admin_post_save(p_pw text, p_section text, p_posts jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from sm_posts where section = p_section;
  insert into sm_posts (section, ord, title, src, file, desc_text, note, youtube_id, search_url)
  select p_section, (e.ord)::int, e.title, e.src, e.file, e.desc_text, e.note, e.youtube_id, e.search_url
  from jsonb_to_recordset(p_posts) as e(ord int, title text, src text, file text, desc_text text, note text, youtube_id text, search_url text);
  return true;
end $$;

create or replace function sm_admin_guest_delete(p_pw text, p_ids uuid[])
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from sm_guestbook where id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function sm_admin_zone_delete(p_pw text, p_ids uuid[])
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from sm_zone where id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function sm_admin_share_set(p_pw text, p_id uuid, p_status text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  update sm_share set status = p_status where id = p_id;
  return found;
end $$;

create or replace function sm_admin_report(p_pw text, p_id uuid, p_action text)
returns boolean language plpgsql security definer set search_path = public as $$
declare r sm_reports;
begin
  if not sm_admin_check(p_pw) then raise exception 'bad password'; end if;
  select * into r from sm_reports where id = p_id;
  if not found then return false; end if;
  if p_action = 'delete' then
    if r.type = 'wall' then delete from sm_guestbook where id = r.target_id; end if;
    if r.type = 'zone' then delete from sm_zone where id = r.target_id; end if;
    if r.type = 'share' then delete from sm_share where id = r.target_id; end if;
  end if;
  delete from sm_reports where id = p_id;
  return true;
end $$;

-- ============================================================================
--  Storage (사진 업로드용 버킷) — Supabase 대시보드에서도 만들 수 있어요
-- ============================================================================
-- insert into storage.buckets (id, name, public) values ('seungmin0922','seungmin0922', true)
-- on conflict do nothing;

-- ── 권한 (읽기 공개 · 쓰기는 RPC 로만) --------------------------------------

-- ── 권한 (읽기 공개 · 쓰기는 RPC 로만) --------------------------------------
revoke all on public.sm_site_config from anon, authenticated;
revoke all on public.sm_posts from anon, authenticated;
revoke all on public.sm_guestbook from anon, authenticated;
revoke all on public.sm_zone from anon, authenticated;
revoke all on public.sm_zone_likes from anon, authenticated;
revoke all on public.sm_share from anon, authenticated;
revoke all on public.sm_reports from anon, authenticated;
revoke all on public.sm_media from anon, authenticated;
revoke all on function public.sm_guestbook_add(text, text) from public;
revoke all on function public.sm_zone_add(text, text, text, text, text) from public;
revoke all on function public.sm_zone_like(uuid, text) from public;
revoke all on function public.sm_share_add(text, text, text, text, jsonb, text, jsonb) from public;
revoke all on function public.sm_share_close(uuid, text) from public;
revoke all on function public.sm_admin_check(text) from public;
revoke all on function public.sm_admin_config_save(text, jsonb, jsonb) from public;
revoke all on function public.sm_admin_post_save(text, text, jsonb) from public;
revoke all on function public.sm_admin_guest_delete(text, uuid[]) from public;
revoke all on function public.sm_admin_zone_delete(text, uuid[]) from public;
revoke all on function public.sm_admin_share_set(text, uuid, text) from public;
revoke all on function public.sm_admin_report(text, uuid, text) from public;

grant select on public.sm_site_config, public.sm_posts, public.sm_guestbook, public.sm_zone, public.sm_zone_likes, public.sm_share, public.sm_reports, public.sm_media to anon, authenticated;

grant execute on function public.sm_guestbook_add(text, text), public.sm_zone_add(text, text, text, text, text), public.sm_zone_like(uuid, text), public.sm_share_add(text, text, text, text, jsonb, text, jsonb), public.sm_share_close(uuid, text), public.sm_admin_check(text), public.sm_admin_config_save(text, jsonb, jsonb), public.sm_admin_post_save(text, text, jsonb), public.sm_admin_guest_delete(text, uuid[]), public.sm_admin_zone_delete(text, uuid[]), public.sm_admin_share_set(text, uuid, text), public.sm_admin_report(text, uuid, text) to anon, authenticated;

