-- 귀문 계정 서버의 표. 귀문 전용 Supabase 프로젝트의 SQL Editor 에서 한 번 실행 (여러 번 해도 탈 없음)
-- 모든 표는 RLS 를 켜고 규칙을 하나도 두지 않음: 공개 열쇠로는 아무것도 읽거나 쓸 수 없고, 함수(서비스 열쇠)만 다룸
create table if not exists gm_acc (
  id   bigint generated always as identity primary key,
  key  text not null unique,             -- 소문자로 맞춘 이름
  name text not null,
  ph   text not null,                    -- 비밀번호 해시 (반복 수.소금.값)
  rh   text not null,                    -- 복구 코드 해시
  adm  boolean not null default false,   -- 관리자. 여기서만 정함
  made timestamptz not null default now()
);
create table if not exists gm_rec (
  id  bigint primary key references gm_acc(id) on delete cascade,
  ver integer not null default 1,
  d   jsonb not null,
  at  timestamptz not null default now()
);
-- 덮기 전 기록의 사본 (한 시간에 하나, 계정마다 5개까지)
create table if not exists gm_bak (
  n   bigint generated always as identity primary key,
  id  bigint not null references gm_acc(id) on delete cascade,
  ver integer not null,
  d   jsonb not null,
  at  timestamptz not null default now()
);
create index if not exists gm_bak_id on gm_bak(id, at desc);
create table if not exists gm_ses (
  h   text primary key,                  -- 들어온 표의 해시. 표 자체는 남기지 않음
  id  bigint not null references gm_acc(id) on delete cascade,
  exp timestamptz not null
);
create index if not exists gm_ses_id on gm_ses(id);
create table if not exists gm_hit (k text primary key, n integer not null, till timestamptz not null);

alter table gm_acc enable row level security;
alter table gm_rec enable row level security;
alter table gm_bak enable row level security;
alter table gm_ses enable row level security;
alter table gm_hit enable row level security;
revoke all on gm_acc, gm_rec, gm_bak, gm_ses, gm_hit from anon, authenticated;
grant all on gm_acc, gm_rec, gm_bak, gm_ses, gm_hit to service_role;

-- 계정과 첫 기록을 함께 만듦. 이미 있는 이름이면 null
create or replace function gm_join(p_key text, p_name text, p_ph text, p_rh text, p_d jsonb) returns bigint
language plpgsql set search_path = public as $$
declare i bigint;
begin
  insert into gm_acc(key, name, ph, rh) values (p_key, p_name, p_ph, p_rh) on conflict (key) do nothing returning id into i;
  if i is null then return null; end if;
  insert into gm_rec(id, d) values (i, p_d);
  return i;
end $$;

-- 받은 번호(ver)가 그대로일 때만 저장. 새 번호를 돌려주고, 다른 기기가 먼저 올렸으면 0
create or replace function gm_save(p_id bigint, p_ver integer, p_d jsonb) returns integer
language plpgsql set search_path = public as $$
declare r gm_rec;
begin
  select * into r from gm_rec where id = p_id for update;
  if r.id is null or r.ver <> p_ver then return 0; end if;
  if not exists (select 1 from gm_bak where id = p_id and at > now() - interval '1 hour') then
    insert into gm_bak(id, ver, d) values (p_id, r.ver, r.d);
    delete from gm_bak where id = p_id and n not in (select n from gm_bak where id = p_id order by n desc limit 5);
  end if;
  update gm_rec set ver = r.ver + 1, d = p_d, at = now() where id = p_id;
  return r.ver + 1;
end $$;

-- 시도 세기: 한도 안이면 0, 넘으면 풀릴 때까지 남은 초
create or replace function gm_try(p_k text, p_sec integer, p_max integer) returns integer
language plpgsql set search_path = public as $$
declare r gm_hit;
begin
  insert into gm_hit(k, n, till) values (p_k, 1, now() + make_interval(secs => p_sec))
  on conflict (k) do update set
    n = case when gm_hit.till < now() then 1 else gm_hit.n + 1 end,
    till = case when gm_hit.till < now() then excluded.till else gm_hit.till end
  returning * into r;
  if random() < 0.01 then delete from gm_hit where till < now() - interval '1 day'; delete from gm_ses where exp < now(); end if;
  if r.n > p_max then return greatest(1, ceil(extract(epoch from r.till - now()))::integer); end if;
  return 0;
end $$;

revoke execute on function gm_join(text, text, text, text, jsonb), gm_save(bigint, integer, jsonb), gm_try(text, integer, integer) from public, anon, authenticated;
grant execute on function gm_join(text, text, text, text, jsonb), gm_save(bigint, integer, jsonb), gm_try(text, integer, integer) to service_role;
