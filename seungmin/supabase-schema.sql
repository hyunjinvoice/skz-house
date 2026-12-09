-- ============================================================================
--  승민의 인생네컷 0922 · Supabase 스키마
--  로컬 모드(브라우저 저장)로도 모든 기능이 동작하고,
--  정식 오픈 때 아래 SQL 을 실행하고 js/config.js 에 URL·anon 키를 넣으면
--  자랑존 · 방명록 · 나눔이 모든 기기에서 공유됩니다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── 1. 사이트 설정 (메뉴 글씨 · 화면 제목) ────────────────────────────────
create table if not exists in_site_config (
  id          int primary key default 1,
  menu        jsonb not null default '{}'::jsonb,   -- { make: {icon,label,desc,sub}, ... }
  views       jsonb not null default '{}'::jsonb,   -- { make: {eyebrow,title,desc}, ... }
  admin_pw_hash text,
  updated_at  timestamptz not null default now()
);
insert into in_site_config (id, admin_pw_hash)
values (1, encode(digest('3311','sha256'),'hex'))
on conflict (id) do nothing;

-- 관리자 비밀번호를 바꾸려면:
-- update in_site_config set admin_pw_hash = encode(digest('새비번','sha256'),'hex') where id = 1;

-- ── 2. 게시글 (갤러리 · 직캠 · 플리 · 특전) ──────────────────────────────
create table if not exists in_posts (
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
create index if not exists in_posts_section_idx on in_posts (section, ord);

-- ── 3. 방명록 (여우 말풍선) ──────────────────────────────────────────────
create table if not exists in_guestbook (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 16),
  body        text not null check (char_length(body) between 1 and 200),
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists in_guestbook_time_idx on in_guestbook (created_at desc);

-- ── 4. 템플릿 자랑존 ────────────────────────────────────────────────────
create table if not exists in_zone (
  id          uuid primary key default gen_random_uuid(),
  nick        text not null check (char_length(nick) between 1 and 16),
  comment     text default '' check (char_length(comment) <= 60),
  pw_hash     text not null,          -- 4자리 비밀번호 해시 (앱에서 sha256)
  image_url   text not null,          -- Supabase Storage 또는 외부 URL
  thumb_url   text default '',
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists in_zone_time_idx on in_zone (created_at desc);

-- ── 5. 하트 ─────────────────────────────────────────────────────────────
create table if not exists in_zone_likes (
  zone_id     uuid not null references in_zone(id) on delete cascade,
  device_id   text not null,
  created_at  timestamptz not null default now(),
  primary key (zone_id, device_id)
);

-- ── 6. 나눔존 ───────────────────────────────────────────────────────────
create table if not exists in_share (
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
create index if not exists in_share_status_idx on in_share (status, created_at desc);

-- ── 7. 신고 ─────────────────────────────────────────────────────────────
create table if not exists in_reports (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('wall','zone','share')),
  target_id   uuid not null,
  label       text default '',
  reason      text default '',
  created_at  timestamptz not null default now()
);

-- ── 8. 업로드 사진 (IndexedDB 대신 쓸 때) ───────────────────────────────
create table if not exists in_media (
  id          uuid primary key default gen_random_uuid(),
  path        text not null,       -- Storage 경로
  name        text default '',
  created_at  timestamptz not null default now()
);

-- ============================================================================
--  RLS : 읽기는 모두, 쓰기는 아래 RPC(관리자 비밀번호 검증)로만
-- ============================================================================
alter table in_site_config enable row level security;
alter table in_posts       enable row level security;
alter table in_guestbook   enable row level security;
alter table in_zone        enable row level security;
alter table in_zone_likes  enable row level security;
alter table in_share       enable row level security;
alter table in_reports     enable row level security;
alter table in_media       enable row level security;

drop policy if exists "public read config"  on in_site_config;
create policy "public read config" on in_site_config for select using (true);

drop policy if exists "public read posts"   on in_posts;
create policy "public read posts" on in_posts for select using (true);

drop policy if exists "public read guest"   on in_guestbook;
create policy "public read guest" on in_guestbook for select using (hidden = false);

drop policy if exists "public read zone"    on in_zone;
create policy "public read zone" on in_zone for select using (hidden = false);

drop policy if exists "public read likes"   on in_zone_likes;
create policy "public read likes" on in_zone_likes for select using (true);

drop policy if exists "public read share"   on in_share;
create policy "public read share" on in_share for select using (status in ('approved','closed'));

-- ============================================================================
--  RPC — 방문자용
-- ============================================================================
create or replace function in_guestbook_add(p_name text, p_body text)
returns in_guestbook language sql security definer as $$
  insert into in_guestbook (name, body)
  values (left(p_name, 16), left(p_body, 200))
  returning *;
$$;

create or replace function in_zone_add(p_nick text, p_comment text, p_pw_hash text, p_image_url text, p_thumb_url text)
returns in_zone language sql security definer as $$
  insert into in_zone (nick, comment, pw_hash, image_url, thumb_url)
  values (left(p_nick,16), left(coalesce(p_comment,''),60), p_pw_hash, p_image_url, coalesce(p_thumb_url,''))
  returning *;
$$;

create or replace function in_zone_like(p_zone uuid, p_device text)
returns int language plpgsql security definer as $$
declare n int;
begin
  insert into in_zone_likes (zone_id, device_id) values (p_zone, p_device)
  on conflict do nothing;
  select count(*) into n from in_zone_likes where zone_id = p_zone;
  return n;
end $$;

create or replace function in_share_add(p_nick text, p_title text, p_give text, p_body text, p_contact jsonb, p_pw_hash text, p_photos jsonb default '[]'::jsonb)
returns in_share language sql security definer as $$
  insert into in_share (nick, title, give, body, contact, photos, pw_hash, status)
  values (left(p_nick,16), left(p_title,60), left(coalesce(p_give,''),40), left(coalesce(p_body,''),400), p_contact, coalesce(p_photos,'[]'::jsonb), p_pw_hash, 'pending')
  returning *;
$$;

-- 이미 만든 테이블에 사진 컬럼만 추가할 때:
-- alter table in_share add column if not exists photos jsonb not null default '[]'::jsonb;

create or replace function in_share_close(p_id uuid, p_pw_hash text)
returns boolean language plpgsql security definer as $$
begin
  update in_share set status = 'closed'
   where id = p_id and pw_hash = p_pw_hash and status = 'approved';
  return found;
end $$;

-- ============================================================================
--  RPC — 관리자 (비밀번호 검증)
-- ============================================================================
create or replace function in_admin_check(p_pw text)
returns boolean language sql security definer as $$
  select encode(digest(p_pw,'sha256'),'hex') = admin_pw_hash from in_site_config where id = 1;
$$;

create or replace function in_admin_config_save(p_pw text, p_menu jsonb, p_views jsonb)
returns boolean language plpgsql security definer as $$
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  update in_site_config set menu = p_menu, views = p_views, updated_at = now() where id = 1;
  return true;
end $$;

create or replace function in_admin_post_save(p_pw text, p_section text, p_posts jsonb)
returns boolean language plpgsql security definer as $$
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from in_posts where section = p_section;
  insert into in_posts (section, ord, title, src, file, desc_text, note, youtube_id, search_url)
  select p_section, (e.ord)::int, e.title, e.src, e.file, e.desc_text, e.note, e.youtube_id, e.search_url
  from jsonb_to_recordset(p_posts) as e(ord int, title text, src text, file text, desc_text text, note text, youtube_id text, search_url text);
  return true;
end $$;

create or replace function in_admin_guest_delete(p_pw text, p_ids uuid[])
returns int language plpgsql security definer as $$
declare n int;
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from in_guestbook where id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function in_admin_zone_delete(p_pw text, p_ids uuid[])
returns int language plpgsql security definer as $$
declare n int;
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from in_zone where id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function in_admin_share_set(p_pw text, p_id uuid, p_status text)
returns boolean language plpgsql security definer as $$
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  update in_share set status = p_status where id = p_id;
  return found;
end $$;

create or replace function in_admin_report(p_pw text, p_id uuid, p_action text)
returns boolean language plpgsql security definer as $$
declare r in_reports;
begin
  if not in_admin_check(p_pw) then raise exception 'bad password'; end if;
  select * into r from in_reports where id = p_id;
  if not found then return false; end if;
  if p_action = 'delete' then
    if r.type = 'wall' then delete from in_guestbook where id = r.target_id; end if;
    if r.type = 'zone' then delete from in_zone where id = r.target_id; end if;
    if r.type = 'share' then delete from in_share where id = r.target_id; end if;
  end if;
  delete from in_reports where id = p_id;
  return true;
end $$;

-- ============================================================================
--  Storage (사진 업로드용 버킷) — Supabase 대시보드에서도 만들 수 있어요
-- ============================================================================
-- insert into storage.buckets (id, name, public) values ('seungmin0922','seungmin0922', true)
-- on conflict do nothing;
