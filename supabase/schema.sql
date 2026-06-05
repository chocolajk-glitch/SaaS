-- ============================================
-- LaunchKit · Supabase Schema v1.1
-- 在 Supabase Dashboard → SQL Editor → New query 中运行
-- ============================================

-- 0. 清理(只清 policy / trigger / function,不动已有数据)
-- ------------------------------------------
-- 注意:这次不 drop table,保留已有的 profile 数据
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_profile_updated on public.profiles;
drop trigger if exists on_profile_protect_role_plan on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Admins can view all profiles" on public.profiles;
drop policy if exists "Admins can update any profile" on public.profiles;
drop function if exists public.is_admin();
drop function if exists public.handle_new_user();
drop function if exists public.handle_updated_at();
drop function if exists public.protect_role_plan();

-- 1. 创建 profiles 表
-- ------------------------------------------
-- 注意:列名是 user_role 不是 role
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  user_role text not null default 'user' check (user_role in ('user', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'pro', 'team')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 索引
create index if not exists profiles_email_idx on public.profiles(email);
create index if not exists profiles_user_role_idx on public.profiles(user_role);

-- 3. 启用 RLS
alter table public.profiles enable row level security;

-- 4. RLS 策略(简化版,role/plan 保护由触发器负责)
-- ------------------------------------------

-- 4.0 辅助函数:判断当前用户是不是 admin
-- 必须用 security definer,否则会无限递归
-- (因为查 profiles 表本身就会触发 RLS)
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce(
    (select user_role = 'admin' from public.profiles where id = auth.uid()),
    false
  );
$$;

-- 4.1 每个人能读自己的 profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- 4.2 每个人能改自己的 profile
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 4.3 管理员能读所有 profile(用辅助函数,避免无限递归)
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

-- 4.4 管理员能改任何 profile
drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- 5. 触发器:auth.users 插入时自动建 profile
-- ------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. 触发器:updated_at 自动维护
-- ------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- 7. 触发器:防止普通用户私自改自己的 role/plan
-- ------------------------------------------
-- 规则:
--   1. role/plan 没变 → 放行
--   2. service_role 操作(管理员脚本) → 放行
--   3. 其他情况 → 必须当前用户是 admin
create or replace function public.protect_role_plan()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  caller_role text;
begin
  -- role/plan 没变,直接放行
  if old.user_role is not distinct from new.user_role
     and old.plan is not distinct from new.plan then
    return new;
  end if;

  -- service_role 操作(后台脚本 / seed)跳过检查
  -- auth.role() 返回 'anon' / 'authenticated' / 'service_role'
  if auth.role() = 'service_role' then
    return new;
  end if;

  -- 看当前操作用户是不是 admin
  select user_role into caller_role
  from public.profiles
  where id = auth.uid();

  if caller_role is distinct from 'admin' then
    raise exception 'Only admins can change role or plan';
  end if;

  return new;
end;
$$;

create trigger on_profile_protect_role_plan
  before update on public.profiles
  for each row execute procedure public.protect_role_plan();

-- ============================================
-- 验证脚本(可选,跑完上面后单独跑)
-- ============================================
-- select * from public.profiles;
-- select tgname, tgrelid::regclass from pg_trigger where tgname like 'on_%';
