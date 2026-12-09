-- ============================================================================
--  창빈 BOSS LEVEL 0811 · Supabase 스키마 (테이블 접두어 cb_)
--  · 이 방의 사이트는 아직 브라우저 저장(localStorage) 방식으로 동작합니다.
--    여기 스키마는 나중에 DB 연결 코드를 붙일 때 쓰는 준비본입니다.
--  · 다른 방과 테이블 이름이 겹치지 않게 cb_ 접두어를 씁니다.
--  전체 8개 방을 한 번에 만들려면 downloads/skz_house_supabase_setup.sql 을 쓰세요.
-- ============================================================================
create table if not exists cb_site_config (
  id          int primary key default 1,
  menu        jsonb not null default '{}'::jsonb,   -- { game: {icon,label,desc,sub}, ... }
  views       jsonb not null default '{}'::jsonb,   -- { game: {eyebrow,title,desc}, ... }
  admin_pw_hash text,
  updated_at  timestamptz not null default now()
);
insert into cb_site_config (id, admin_pw_hash)
values (1, encode(sha256(convert_to('3311','UTF8')),'hex'))
on conflict (id) do nothing;

-- 관리자 비밀번호를 바꾸려면:
-- update cb_site_config set admin_pw_hash = encode(sha256(convert_to('새비번','UTF8')),'hex') where id = 1;

-- ── 2. 게시글 (갤러리 · 직캠 · 플리 · 특전) ──────────────────────────────
create table if not exists cb_posts (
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
create index if not exists cb_posts_section_idx on cb_posts (section, ord);

-- ── 3. 방명록 (여우 말풍선) ──────────────────────────────────────────────
create table if not exists cb_guestbook (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 16),
  body        text not null check (char_length(body) between 1 and 200),
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists cb_guestbook_time_idx on cb_guestbook (created_at desc);

-- ── 5. 나눔존 ───────────────────────────────────────────────────────────
create table if not exists cb_share (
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
create index if not exists cb_share_status_idx on cb_share (status, created_at desc);

-- ── 7. 신고 ─────────────────────────────────────────────────────────────
create table if not exists cb_reports (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('wall','share')),
  target_id   uuid not null,
  label       text default '',
  reason      text default '',
  created_at  timestamptz not null default now()
);

-- ── 8. 업로드 사진 (IndexedDB 대신 쓸 때) ───────────────────────────────
create table if not exists cb_media (
  id          uuid primary key default gen_random_uuid(),
  path        text not null,       -- Storage 경로
  name        text default '',
  created_at  timestamptz not null default now()
);

-- ============================================================================
--  RLS : 읽기는 모두, 쓰기는 아래 RPC(관리자 비밀번호 검증)로만
-- ============================================================================
alter table cb_site_config enable row level security;
alter table cb_posts       enable row level security;
alter table cb_guestbook   enable row level security;
alter table cb_share       enable row level security;
alter table cb_reports     enable row level security;
alter table cb_media       enable row level security;

drop policy if exists "public read config"  on cb_site_config;
create policy "public read config" on cb_site_config for select using (true);

drop policy if exists "public read posts"   on cb_posts;
create policy "public read posts" on cb_posts for select using (true);

drop policy if exists "public read guest"   on cb_guestbook;
create policy "public read guest" on cb_guestbook for select using (hidden = false);

drop policy if exists "public read share"   on cb_share;
create policy "public read share" on cb_share for select using (status in ('approved','closed'));

-- ============================================================================
--  RPC — 방문자용
-- ============================================================================
create or replace function cb_guestbook_add(p_name text, p_body text)
returns cb_guestbook language sql security definer set search_path = public as $$
  insert into cb_guestbook (name, body)
  values (left(p_name, 16), left(p_body, 200))
  returning *;
$$;

create or replace function cb_share_add(p_nick text, p_title text, p_give text, p_body text, p_contact jsonb, p_pw_hash text, p_photos jsonb default '[]'::jsonb)
returns cb_share language sql security definer set search_path = public as $$
  insert into cb_share (nick, title, give, body, contact, photos, pw_hash, status)
  values (left(p_nick,16), left(p_title,60), left(coalesce(p_give,''),40), left(coalesce(p_body,''),400), p_contact, coalesce(p_photos,'[]'::jsonb), p_pw_hash, 'pending')
  returning *;
$$;

-- 이미 만든 테이블에 사진 컬럼만 추가할 때:
-- alter table cb_share add column if not exists photos jsonb not null default '[]'::jsonb;

create or replace function cb_share_close(p_id uuid, p_pw_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update cb_share set status = 'closed'
   where id = p_id and pw_hash = p_pw_hash and status = 'approved';
  return found;
end $$;

-- ============================================================================
--  RPC — 관리자 (비밀번호 검증)
-- ============================================================================
create or replace function cb_admin_check(p_pw text)
returns boolean language sql security definer set search_path = public as $$
  select encode(sha256(convert_to(p_pw,'UTF8')),'hex') = admin_pw_hash from cb_site_config where id = 1;
$$;

create or replace function cb_admin_config_save(p_pw text, p_menu jsonb, p_views jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not cb_admin_check(p_pw) then raise exception 'bad password'; end if;
  update cb_site_config set menu = p_menu, views = p_views, updated_at = now() where id = 1;
  return true;
end $$;

create or replace function cb_admin_post_save(p_pw text, p_section text, p_posts jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not cb_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from cb_posts where section = p_section;
  insert into cb_posts (section, ord, title, src, file, desc_text, note, youtube_id, search_url)
  select p_section, (e.ord)::int, e.title, e.src, e.file, e.desc_text, e.note, e.youtube_id, e.search_url
  from jsonb_to_recordset(p_posts) as e(ord int, title text, src text, file text, desc_text text, note text, youtube_id text, search_url text);
  return true;
end $$;

create or replace function cb_admin_guest_delete(p_pw text, p_ids uuid[])
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not cb_admin_check(p_pw) then raise exception 'bad password'; end if;
  delete from cb_guestbook where id = any(p_ids);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function cb_admin_share_set(p_pw text, p_id uuid, p_status text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not cb_admin_check(p_pw) then raise exception 'bad password'; end if;
  update cb_share set status = p_status where id = p_id;
  return found;
end $$;

create or replace function cb_admin_report(p_pw text, p_id uuid, p_action text)
returns boolean language plpgsql security definer set search_path = public as $$
declare r cb_reports;
begin
  if not cb_admin_check(p_pw) then raise exception 'bad password'; end if;
  select * into r from cb_reports where id = p_id;
  if not found then return false; end if;
  if p_action = 'delete' then
    if r.type = 'wall' then delete from cb_guestbook where id = r.target_id; end if;
    if r.type = 'share' then delete from cb_share where id = r.target_id; end if;
  end if;
  delete from cb_reports where id = p_id;
  return true;
end $$;

-- ============================================================================
--  Storage (사진 업로드용 버킷) — Supabase 대시보드에서도 만들 수 있어요
-- ============================================================================
-- insert into storage.buckets (id, name, public) values ('cb0811','cb0811', true)
-- on conflict do nothing;

-- ── 권한 (읽기 공개 · 쓰기는 RPC 로만) --------------------------------------

-- ── 권한 (읽기 공개 · 쓰기는 RPC 로만) --------------------------------------
revoke all on public.cb_site_config from anon, authenticated;
revoke all on public.cb_posts from anon, authenticated;
revoke all on public.cb_guestbook from anon, authenticated;
revoke all on public.cb_share from anon, authenticated;
revoke all on public.cb_reports from anon, authenticated;
revoke all on public.cb_media from anon, authenticated;
revoke all on function public.cb_guestbook_add(text, text) from public;
revoke all on function public.cb_share_add(text, text, text, text, jsonb, text, jsonb) from public;
revoke all on function public.cb_share_close(uuid, text) from public;
revoke all on function public.cb_admin_check(text) from public;
revoke all on function public.cb_admin_config_save(text, jsonb, jsonb) from public;
revoke all on function public.cb_admin_post_save(text, text, jsonb) from public;
revoke all on function public.cb_admin_guest_delete(text, uuid[]) from public;
revoke all on function public.cb_admin_share_set(text, uuid, text) from public;
revoke all on function public.cb_admin_report(text, uuid, text) from public;

grant select on public.cb_site_config, public.cb_posts, public.cb_guestbook, public.cb_share, public.cb_reports, public.cb_media to anon, authenticated;

grant execute on function public.cb_guestbook_add(text, text), public.cb_share_add(text, text, text, text, jsonb, text, jsonb), public.cb_share_close(uuid, text), public.cb_admin_check(text), public.cb_admin_config_save(text, jsonb, jsonb), public.cb_admin_post_save(text, text, jsonb), public.cb_admin_guest_delete(text, uuid[]), public.cb_admin_share_set(text, uuid, text), public.cb_admin_report(text, uuid, text) to anon, authenticated;

