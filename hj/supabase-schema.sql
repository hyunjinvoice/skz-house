-- ============================================================================
--  PICK! 0320 인형 뽑기방 · Supabase 스키마 (테이블 접두어 pick_)
--  · 이 방은 Supabase 와 실제로 연결되어 있습니다(config.js 의 URL·키).
--  · 여러 번 실행해도 안전합니다(멱등).
--  전체 8개 방을 한 번에 만들려면 downloads/skz_house_supabase_setup.sql 을 쓰세요.
-- ============================================================================

-- ── 설정 ────────────────────────────────────────────────────────────────────
create table if not exists public.pick_settings (
  id            int primary key default 1 check (id = 1),
  admin_pw_hash text not null,
  daily_limit   int  not null default 10,
  dm_handle     text not null default '@hyunjinvoice',
  updated_at    timestamptz not null default now()
);

insert into public.pick_settings (id, admin_pw_hash)
values (1, encode(sha256(convert_to('3311','UTF8')), 'hex'))
on conflict (id) do nothing;

-- ── 재고(라운드) ────────────────────────────────────────────────────────────
create table if not exists public.pick_state (
  id         int primary key default 1 check (id = 1),
  round      int not null default 1,
  stock_1    int not null default 20,
  stock_2    int not null default 0,
  stock_3    int not null default 0,
  stock_0    int not null default 80,   -- 참여상 (2026-12-03 · 단일 상품 20 / 참여상 80)
  updated_at timestamptz not null default now()
);

insert into public.pick_state (id) values (1) on conflict (id) do nothing;

-- ── 참여자(익명 게스트) ─────────────────────────────────────────────────────
create table if not exists public.pick_guests (
  guest_id    text primary key,
  nickname    text,
  tokens      int  not null default 0,
  today       date,
  today_count int  not null default 0,
  created_at  timestamptz not null default now()
);

-- ── 방명록 ──────────────────────────────────────────────────────────────────
create table if not exists public.pick_entries (
  id         uuid primary key default gen_random_uuid(),
  guest_id   text not null,
  name       text not null,
  message    text not null,
  round      int  not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists pick_entries_created_idx on public.pick_entries (created_at desc);
create index if not exists pick_entries_guest_idx on public.pick_entries (guest_id, created_at desc);
alter table public.pick_entries add column if not exists edited_at timestamptz;

-- ── 당첨 기록 ───────────────────────────────────────────────────────────────
create table if not exists public.pick_wins (
  id         uuid primary key default gen_random_uuid(),
  guest_id   text,
  name       text,
  rank       int  not null,
  code       text not null,
  round      int  not null,
  created_at timestamptz not null default now()
);
create index if not exists pick_wins_round_idx on public.pick_wins (round, created_at desc);

-- ============================================================================
--  사이트 콘텐츠 (관리자 모드에서 편집하는 메뉴 글씨 · 게시글)
-- ============================================================================

-- 메뉴 글씨 · 보기 제목 등 작은 설정값 (key: home | menu | views)
create table if not exists public.pick_site_config (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- 각 메뉴의 게시글 (view: gallery | cams | playlist | perks_phone | perks_tablet | art)
create table if not exists public.pick_site_posts (
  id         text primary key,
  view       text not null,
  pos        int  not null default 0,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists pick_site_posts_view_idx on public.pick_site_posts (view, pos);

-- ============================================================================
--  함수 (모두 security definer — anon 은 테이블을 직접 건드리지 못한다)
-- ============================================================================

-- 내 상태(토큰/오늘 작성수)
create or replace function public.pick_status(p_guest_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest public.pick_guests;
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_limit int;
begin
  select daily_limit into v_limit from pick_settings where id = 1;
  if p_guest_id is null or p_guest_id = '' then
    return jsonb_build_object('ok', true, 'tokens', 0, 'today_count', 0, 'limit', coalesce(v_limit, 10), 'nickname', null);
  end if;

  select * into v_guest from pick_guests where guest_id = p_guest_id;
  if v_guest.guest_id is null then
    return jsonb_build_object('ok', true, 'tokens', 0, 'today_count', 0, 'limit', coalesce(v_limit, 10), 'nickname', null);
  end if;

  return jsonb_build_object(
    'ok', true,
    'tokens', v_guest.tokens,
    'today_count', case when v_guest.today = v_today then v_guest.today_count else 0 end,
    'limit', coalesce(v_limit, 10),
    'nickname', v_guest.nickname
  );
end $$;

-- 방명록 작성 → 토큰 1개 (하루 제한)
create or replace function public.pick_give_token(p_guest_id text, p_name text, p_message text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_limit int;
  v_guest public.pick_guests;
  v_state public.pick_state;
  v_count int;
  v_name text;
  v_msg text;
  v_entry_id uuid;
begin
  if p_guest_id is null or length(p_guest_id) < 8 then
    return jsonb_build_object('ok', false, 'error', 'bad_guest');
  end if;

  v_msg := btrim(coalesce(p_message, ''));
  if v_msg = '' then
    return jsonb_build_object('ok', false, 'error', 'empty_message');
  end if;
  if length(v_msg) > 140 then
    v_msg := left(v_msg, 140);
  end if;

  v_name := left(coalesce(nullif(btrim(p_name), ''), '익명의 스테이'), 16);

  perform pg_advisory_xact_lock(hashtext(p_guest_id));

  select daily_limit into v_limit from pick_settings where id = 1;
  v_limit := coalesce(v_limit, 10);
  select * into v_state from pick_state where id = 1;

  insert into pick_guests (guest_id) values (p_guest_id)
  on conflict (guest_id) do nothing;

  select * into v_guest from pick_guests where guest_id = p_guest_id for update;

  v_count := case when v_guest.today = v_today then v_guest.today_count else 0 end;
  if v_count >= v_limit then
    return jsonb_build_object('ok', false, 'error', 'daily_limit', 'today_count', v_count, 'limit', v_limit);
  end if;

  insert into pick_entries (guest_id, name, message, round)
  values (p_guest_id, v_name, v_msg, coalesce(v_state.round, 1))
  returning id into v_entry_id;

  update pick_guests
     set tokens = tokens + 1,
         today = v_today,
         today_count = v_count + 1,
         nickname = v_name
   where guest_id = p_guest_id
   returning * into v_guest;

  return jsonb_build_object(
    'ok', true,
    'tokens', v_guest.tokens,
    'today_count', v_guest.today_count,
    'limit', v_limit,
    'entry_id', v_entry_id
  );
end $$;

-- 뽑기: 요청한 등수의 재고를 원자적으로 차감하고 당첨 코드 발급
create or replace function public.pick_draw(p_guest_id text, p_rank int)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest public.pick_guests;
  v_state public.pick_state;
  v_rank int := p_rank;
  v_code text;
  v_prefix text;
begin
  if p_guest_id is null or length(p_guest_id) < 8 then
    return jsonb_build_object('ok', false, 'error', 'bad_guest');
  end if;

  perform pg_advisory_xact_lock(hashtext(p_guest_id));

  select * into v_state from pick_state where id = 1 for update;
  select * into v_guest from pick_guests where guest_id = p_guest_id for update;

  if v_guest.guest_id is null then
    return jsonb_build_object('ok', false, 'error', 'no_token');
  end if;
  if v_guest.tokens < 1 then
    return jsonb_build_object('ok', false, 'error', 'no_token');
    end if;

  if v_rank not in (0, 1, 2, 3) then
    v_rank := 0;
  end if;

  -- 요청한 등수가 이미 소진됐으면 참여상으로 대체
  if (v_rank = 1 and v_state.stock_1 <= 0)
     or (v_rank = 2 and v_state.stock_2 <= 0)
     or (v_rank = 3 and v_state.stock_3 <= 0) then
    v_rank := 0;
  end if;

  if (v_rank = 1 and v_state.stock_1 <= 0)
     or (v_rank = 2 and v_state.stock_2 <= 0)
     or (v_rank = 3 and v_state.stock_3 <= 0)
     or (v_rank = 0 and v_state.stock_0 <= 0) then
    return jsonb_build_object(
      'ok', false,
      'error', 'sold_out',
      'stock', jsonb_build_object('1', v_state.stock_1, '2', v_state.stock_2, '3', v_state.stock_3, '0', v_state.stock_0)
    );
  end if;

  update pick_state
     set stock_1 = stock_1 - case when v_rank = 1 then 1 else 0 end,
         stock_2 = stock_2 - case when v_rank = 2 then 1 else 0 end,
         stock_3 = stock_3 - case when v_rank = 3 then 1 else 0 end,
         stock_0 = stock_0 - case when v_rank = 0 then 1 else 0 end,
         updated_at = now()
   where id = 1
   returning * into v_state;

  update pick_guests set tokens = tokens - 1 where guest_id = p_guest_id
  returning * into v_guest;

  v_prefix := case v_rank
    when 1 then 'PICK0320-1ST-'
    when 2 then 'PICK0320-2ND-'
    when 3 then 'PICK0320-3RD-'
    else 'PICK0320-LUCKY-'
  end;
  v_code := v_prefix || upper(substr(gen_random_uuid()::text, 1, 4));

  insert into pick_wins (guest_id, name, rank, code, round)
  values (p_guest_id, coalesce(v_guest.nickname, '익명의 스테이'), v_rank, v_code, v_state.round);

  return jsonb_build_object(
    'ok', true,
    'rank', v_rank,
    'code', v_code,
    'tokens', v_guest.tokens,
    'fallback', (v_rank <> p_rank),
    'stock', jsonb_build_object('1', v_state.stock_1, '2', v_state.stock_2, '3', v_state.stock_3, '0', v_state.stock_0)
  );
end $$;

-- 관리자 확인
create or replace function public.pick_is_admin(p_pw text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from pick_settings
     where id = 1 and admin_pw_hash = encode(sha256(convert_to(coalesce(p_pw, ''),'UTF8')), 'hex')
  );
$$;

-- 관리자: 현황(재고·당첨 코드·참여자 수)
create or replace function public.pick_admin_state(p_pw text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_state public.pick_state;
  v_wins jsonb;
  v_entries int;
  v_guests int;
  v_tokens int;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;

  select * into v_state from pick_state where id = 1;

  select coalesce(jsonb_agg(jsonb_build_object(
            'id', w.id, 'rank', w.rank, 'code', w.code,
            'name', w.name, 'created_at', w.created_at)
          order by w.created_at desc), '[]'::jsonb)
    into v_wins
    from pick_wins w
   where w.round = v_state.round;

  select count(*) into v_entries from pick_entries;
  select count(*), coalesce(sum(tokens), 0) into v_guests, v_tokens from pick_guests;

  return jsonb_build_object(
    'ok', true,
    'round', v_state.round,
    'stock', jsonb_build_object('1', v_state.stock_1, '2', v_state.stock_2, '3', v_state.stock_3, '0', v_state.stock_0),
    'wins', v_wins,
    'entries', v_entries,
    'guests', v_guests,
    'tokens', v_tokens
  );
end $$;

-- 관리자: 재고 50개 리셋 (라운드 +1)
create or replace function public.pick_admin_reset(p_pw text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_state public.pick_state;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;

  update pick_state
     set round = round + 1,
         stock_1 = 20,
         stock_2 = 0,
         stock_3 = 0,
         stock_0 = 80,
         updated_at = now()
   where id = 1
   returning * into v_state;

  return jsonb_build_object(
    'ok', true,
    'round', v_state.round,
    'stock', jsonb_build_object('1', v_state.stock_1, '2', v_state.stock_2, '3', v_state.stock_3, '0', v_state.stock_0)
  );
end $$;

-- ============================================================================
--  관리자: 방명록 목록 · 삭제
-- ============================================================================
create or replace function public.pick_admin_entries(p_pw text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_list jsonb;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
            'id', e.id, 'name', e.name, 'message', e.message, 'created_at', e.created_at)
          order by e.created_at desc), '[]'::jsonb)
    into v_list
    from pick_entries e;

  return jsonb_build_object('ok', true, 'entries', v_list);
end $$;

-- p_ids 가 null 이면 전체 삭제
create or replace function public.pick_admin_entries_delete(p_pw text, p_ids uuid[] default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_del int := 0;
  v_left int := 0;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;

  if p_ids is null or array_length(p_ids, 1) is null then
    select count(*) into v_del from pick_entries;
    delete from pick_entries;
  else
    with d as (delete from pick_entries where id = any(p_ids) returning 1)
    select count(*) into v_del from d;
  end if;

  select count(*) into v_left from pick_entries;
  return jsonb_build_object('ok', true, 'deleted', v_del, 'left', v_left);
end $$;

-- ============================================================================
--  관리자: 사이트 콘텐츠(메뉴 글씨 · 게시글) 저장
-- ============================================================================
create or replace function public.pick_content_save_meta(
  p_pw text, p_home jsonb default null, p_menu jsonb default null, p_views jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;

  if p_home is not null then
    insert into pick_site_config (key, value, updated_at) values ('home', p_home, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
  if p_menu is not null then
    insert into pick_site_config (key, value, updated_at) values ('menu', p_menu, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
  if p_views is not null then
    insert into pick_site_config (key, value, updated_at) values ('views', p_views, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;

  return jsonb_build_object('ok', true);
end $$;

-- 한 메뉴(section)의 게시글 목록을 통째로 교체 (등록 · 수정 · 삭제 · 순서)
create or replace function public.pick_content_save_section(
  p_pw text, p_view text, p_items jsonb, p_ids text[] default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int := 0;
  v_id text;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;
  if p_view not in ('gallery', 'cams', 'playlist', 'perks_phone', 'perks_tablet', 'art') then
    return jsonb_build_object('ok', false, 'error', 'bad_view');
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    p_items := '[]'::jsonb;
  end if;

  delete from pick_site_posts where view = p_view;

  for i in 0 .. jsonb_array_length(p_items) - 1 loop
    v_id := coalesce(nullif(btrim(coalesce((p_ids)[i + 1], '')), ''), gen_random_uuid()::text);
    insert into pick_site_posts (id, view, pos, data, updated_at)
    values (v_id, p_view, i, p_items -> i, now())
    on conflict (id) do update
       set view = excluded.view, pos = excluded.pos, data = excluded.data, updated_at = now();
    v_count := v_count + 1;
  end loop;

  return jsonb_build_object('ok', true, 'view', p_view, 'count', v_count);
end $$;

-- ============================================================================
--  권한 / RLS
--  · anon 은 pick_state · pick_entries · pick_wins 를 "읽기"만 할 수 있다.
--  · pick_guests, pick_settings 는 anon 접근 불가 (토큰은 함수로만 관리).
-- ============================================================================
alter table public.pick_state    enable row level security;
alter table public.pick_entries  enable row level security;
alter table public.pick_wins     enable row level security;
alter table public.pick_guests   enable row level security;
alter table public.pick_settings enable row level security;
alter table public.pick_site_config   enable row level security;
alter table public.pick_site_posts    enable row level security;

drop policy if exists pick_state_read on public.pick_state;
create policy pick_state_read on public.pick_state for select using (true);

drop policy if exists pick_entries_read on public.pick_entries;
create policy pick_entries_read on public.pick_entries for select using (true);

drop policy if exists pick_wins_read on public.pick_wins;
create policy pick_wins_read on public.pick_wins for select using (true);

drop policy if exists pick_site_config_read on public.pick_site_config;
create policy pick_site_config_read on public.pick_site_config for select using (true);

drop policy if exists pick_site_posts_read on public.pick_site_posts;
create policy pick_site_posts_read on public.pick_site_posts for select using (true);

revoke all on public.pick_settings from anon, authenticated;
revoke all on public.pick_guests   from anon, authenticated;
revoke all on public.pick_state    from anon, authenticated;
revoke all on public.pick_entries  from anon, authenticated;
revoke all on public.pick_wins     from anon, authenticated;
revoke all on public.pick_site_config   from anon, authenticated;
revoke all on public.pick_site_posts    from anon, authenticated;

grant select on public.pick_state, public.pick_entries, public.pick_wins to anon, authenticated;
grant select on public.pick_site_config, public.pick_site_posts to anon, authenticated;

revoke all on function public.pick_status(text) from public;
revoke all on function public.pick_give_token(text, text, text) from public;
revoke all on function public.pick_draw(text, int) from public;
revoke all on function public.pick_is_admin(text) from public;
revoke all on function public.pick_admin_state(text) from public;
revoke all on function public.pick_admin_reset(text) from public;
revoke all on function public.pick_admin_entries(text) from public;
revoke all on function public.pick_admin_entries_delete(text, uuid[]) from public;
revoke all on function public.pick_content_save_meta(text, jsonb, jsonb, jsonb) from public;
revoke all on function public.pick_content_save_section(text, text, jsonb, text[]) from public;

grant execute on function public.pick_status(text) to anon, authenticated;
grant execute on function public.pick_give_token(text, text, text) to anon, authenticated;
grant execute on function public.pick_draw(text, int) to anon, authenticated;
grant execute on function public.pick_admin_state(text) to anon, authenticated;
grant execute on function public.pick_admin_reset(text) to anon, authenticated;
grant execute on function public.pick_admin_entries(text) to anon, authenticated;
grant execute on function public.pick_admin_entries_delete(text, uuid[]) to anon, authenticated;
grant execute on function public.pick_content_save_meta(text, jsonb, jsonb, jsonb) to anon, authenticated;
grant execute on function public.pick_content_save_section(text, text, jsonb, text[]) to anon, authenticated;

-- ============================================================================
--  참고
--  · 이 구조는 "팬 이벤트용" 공개 사이트를 전제로 한 것입니다. anon 키가 공개되므로
--    RPC 를 직접 호출해 재고를 소모시키는 것까지는 막을 수 없습니다.
--    더 강한 보호가 필요하면 Supabase Edge Function 뒤로 anon 키를 숨기세요.
--  · 당첨 코드는 서버(RPC)에서만 생성됩니다. 클라이언트 위조로는 새 코드를 만들 수 없습니다.
-- ============================================================================

-- ============================================================================
--  기기 ID · 1회용 토큰 충전 코드 (2026-12-03 추가)
--  · 브라우저마다 'P0320-XXXX' 기기 ID를 발급하고 게스트(guest_id)와 연결합니다.
--  · 정식 오픈에서는 관리자가 기기 ID만으로 바로 토큰을 넣을 수 있고
--    (pick_admin_grant_device), 코드를 건네는 방식도 쓸 수 있습니다
--    (pick_admin_issue_code → pick_redeem_code).
-- ============================================================================

create table if not exists public.pick_devices (
  device_code text primary key,
  guest_id    text not null,
  created_at  timestamptz not null default now()
);
create index if not exists pick_devices_guest_idx on public.pick_devices (guest_id);

create table if not exists public.pick_token_codes (
  code        text primary key,
  device_code text not null,
  tokens      int  not null check (tokens between 1 and 999),
  used        boolean not null default false,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);

create table if not exists public.pick_token_grants (
  id          uuid primary key default gen_random_uuid(),
  device_code text not null,
  guest_id    text,
  tokens      int  not null,
  via         text not null default 'code',   -- code | admin
  created_at  timestamptz not null default now()
);

-- 기기 ID ↔ 게스트 연결 (사이트가 처음 열릴 때 한 번)
create or replace function public.pick_device_register(p_device text, p_guest text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(p_device, '') !~ '^P0320-[A-Z2-9]{4}$' or coalesce(p_guest, '') = '' then
    return jsonb_build_object('ok', false, 'error', 'bad_input');
  end if;
  insert into pick_guests (guest_id) values (p_guest) on conflict (guest_id) do nothing;
  insert into pick_devices (device_code, guest_id) values (p_device, p_guest)
    on conflict (device_code) do update set guest_id = excluded.guest_id;
  return jsonb_build_object('ok', true, 'device', p_device, 'guest', p_guest);
end $$;

-- 관리자: 기기 ID + 수량 → 1회용 충전 코드 발급
create or replace function public.pick_admin_issue_code(p_pw text, p_device text, p_tokens int)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nonce text := '';
  v_code text;
  v_tokens int := greatest(1, least(999, coalesce(p_tokens, 0)));
  v_device text := upper(trim(coalesce(p_device, '')));
  i int;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;
  if v_device !~ '^P0320-[A-Z2-9]{4}$' then
    return jsonb_build_object('ok', false, 'error', 'bad_device');
  end if;
  for i in 1..4 loop
    v_nonce := v_nonce || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1);
  end loop;
  v_code := 'TOKEN-' || substr(v_device from 7) || '-' || v_tokens || '-' || v_nonce || '-' ||
            upper(substr(encode(sha256(convert_to('PICK0320|' || v_device || ':' || v_tokens || ':' || v_nonce,'UTF8')), 'hex'), 1, 4));
  insert into pick_token_codes (code, device_code, tokens) values (v_code, v_device, v_tokens);
  return jsonb_build_object('ok', true, 'code', v_code, 'device', v_device, 'tokens', v_tokens);
end $$;

-- 사용자: 받은 코드로 충전 (기기 일치 · 1회만)
create or replace function public.pick_redeem_code(p_code text, p_device text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code public.pick_token_codes;
  v_device text := upper(trim(coalesce(p_device, '')));
  v_guest text;
  v_tokens int;
begin
  select * into v_code from pick_token_codes where code = upper(trim(coalesce(p_code, ''))) for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'bad_code');
  end if;
  if v_code.used then
    return jsonb_build_object('ok', false, 'error', 'used');
  end if;
  if v_code.device_code <> v_device then
    return jsonb_build_object('ok', false, 'error', 'device_mismatch');
  end if;
  select guest_id into v_guest from pick_devices where device_code = v_device;
  if v_guest is null then
    return jsonb_build_object('ok', false, 'error', 'device_unknown');
  end if;
  update pick_token_codes set used = true, used_at = now() where code = v_code.code;
  update pick_guests set tokens = tokens + v_code.tokens where guest_id = v_guest
    returning tokens into v_tokens;
  insert into pick_token_grants (device_code, guest_id, tokens, via) values (v_device, v_guest, v_code.tokens, 'code');
  return jsonb_build_object('ok', true, 'tokens', v_code.tokens, 'total', coalesce(v_tokens, 0));
end $$;

-- 관리자: 기기 ID만으로 바로 지급 (코드 전달 없이 · 정식 오픈 기본 경로)
create or replace function public.pick_admin_grant_device(p_pw text, p_device text, p_tokens int)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device text := upper(trim(coalesce(p_device, '')));
  v_guest text;
  v_tokens int;
begin
  if not pick_is_admin(p_pw) then
    return jsonb_build_object('ok', false, 'error', 'bad_password');
  end if;
  if v_device !~ '^P0320-[A-Z2-9]{4}$' then
    return jsonb_build_object('ok', false, 'error', 'bad_device');
  end if;
  select guest_id into v_guest from pick_devices where device_code = v_device;
  if v_guest is null then
    return jsonb_build_object('ok', false, 'error', 'device_unknown');
  end if;
  update pick_guests
     set tokens = tokens + greatest(1, least(999, coalesce(p_tokens, 0)))
   where guest_id = v_guest
   returning tokens into v_tokens;
  insert into pick_token_grants (device_code, guest_id, tokens, via)
    values (v_device, v_guest, greatest(1, least(999, coalesce(p_tokens, 0))), 'admin');
  return jsonb_build_object('ok', true, 'device', v_device, 'added', p_tokens, 'total', coalesce(v_tokens, 0));
end $$;

alter table public.pick_devices      enable row level security;
alter table public.pick_token_codes  enable row level security;
alter table public.pick_token_grants enable row level security;

revoke all on public.pick_devices      from anon, authenticated;
revoke all on public.pick_token_codes  from anon, authenticated;
revoke all on public.pick_token_grants from anon, authenticated;

revoke all on function public.pick_device_register(text, text) from public;
revoke all on function public.pick_admin_issue_code(text, text, int) from public;
revoke all on function public.pick_redeem_code(text, text) from public;
revoke all on function public.pick_admin_grant_device(text, text, int) from public;

grant execute on function public.pick_device_register(text, text) to anon, authenticated;
grant execute on function public.pick_redeem_code(text, text) to anon, authenticated;
grant execute on function public.pick_admin_issue_code(text, text, int) to anon, authenticated;
grant execute on function public.pick_admin_grant_device(text, text, int) to anon, authenticated;

-- ============================================================================
--  ✏️ 방명록: 내가 쓴 글 수정 / 삭제 (guest_id 로 소유 확인)
--     · 사이트에 로그인이 없어서, 브라우저가 만든 guest_id 를 신분증처럼 씁니다.
--     · 내가 쓴 방명록 카드에만 [수정] [삭제] 버튼이 보이고, 이 함수들이
--       guest_id 가 같은 글인지 확인한 뒤에만 고치거나 지웁니다.
-- ============================================================================
create or replace function public.pick_guestbook_edit(p_guest_id text, p_entry_id uuid, p_message text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_msg text;
  v_row public.pick_entries;
begin
  if p_guest_id is null or length(p_guest_id) < 8 then
    return jsonb_build_object('ok', false, 'error', 'bad_guest');
  end if;
  if p_entry_id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  v_msg := btrim(coalesce(p_message, ''));
  if v_msg = '' then
    return jsonb_build_object('ok', false, 'error', 'empty_message');
  end if;
  if length(v_msg) > 140 then
    v_msg := left(v_msg, 140);
  end if;

  update pick_entries
     set message = v_msg,
         edited_at = now()
   where id = p_entry_id
     and guest_id = p_guest_id
  returning * into v_row;

  if v_row.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_mine');
  end if;

  return jsonb_build_object(
    'ok', true,
    'entry', jsonb_build_object(
      'id', v_row.id, 'message', v_row.message,
      'created_at', v_row.created_at, 'edited_at', v_row.edited_at
    )
  );
end $$;

create or replace function public.pick_guestbook_delete(p_guest_id text, p_entry_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if p_guest_id is null or length(p_guest_id) < 8 then
    return jsonb_build_object('ok', false, 'error', 'bad_guest');
  end if;

  delete from pick_entries
   where id = p_entry_id
     and guest_id = p_guest_id
  returning id into v_id;

  if v_id is null then
    return jsonb_build_object('ok', false, 'error', 'not_mine');
  end if;

  return jsonb_build_object('ok', true, 'deleted', 1);
end $$;

grant execute on function public.pick_guestbook_edit(text, uuid, text) to anon, authenticated;
grant execute on function public.pick_guestbook_delete(text, uuid) to anon, authenticated;
