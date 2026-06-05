-- ============================================
-- LaunchKit · Generations Table
-- 在 Supabase Dashboard → SQL Editor 跑
-- ============================================

-- 0. 清理(便于重跑)
drop trigger if exists on_generation_created on public.generations;
drop policy if exists "Users can view own generations" on public.generations;
drop policy if exists "Users can insert own generations" on public.generations;
drop policy if exists "Users can update own generations" on public.generations;
drop policy if exists "Users can delete own generations" on public.generations;
drop policy if exists "Admins can view all generations" on public.generations;
drop table if exists public.generations;

-- 1. 创建 generations 表
create table public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- 输入
  product_name text not null,
  product_desc text not null,
  audience text,
  selling_points jsonb not null default '[]'::jsonb,
  channel text not null,
  tone text not null,

  -- 输出
  result jsonb,
  status text not null default 'pending' check (status in ('pending', 'success', 'failed')),
  error_message text,

  -- 时间
  created_at timestamptz not null default now()
);

-- 2. 索引
create index generations_user_id_idx on public.generations(user_id);
create index generations_created_at_idx on public.generations(created_at desc);
create index generations_status_idx on public.generations(status);
create index generations_channel_idx on public.generations(channel);

-- 3. 启用 RLS
alter table public.generations enable row level security;

-- 4. RLS 策略

-- 4.1 用户能看自己的所有生成
create policy "Users can view own generations"
  on public.generations for select
  using (auth.uid() = user_id);

-- 4.2 用户能插入自己的生成(实际 API 路由用 service_role 写)
create policy "Users can insert own generations"
  on public.generations for insert
  with check (auth.uid() = user_id);

-- 4.3 用户能更新自己的生成(API 路由更新 status/result 用)
create policy "Users can update own generations"
  on public.generations for update
  using (auth.uid() = user_id);

-- 4.4 用户能删除自己的生成
create policy "Users can delete own generations"
  on public.generations for delete
  using (auth.uid() = user_id);

-- 4.5 管理员能看所有生成
create policy "Admins can view all generations"
  on public.generations for select
  using (public.is_admin());

-- 5. updated_at 触发器(可选,本表用 created_at 不更新,先不加)

-- ============================================
-- 验证:跑完后单独跑这些
-- ============================================
-- select tgname from pg_trigger where tgname like 'on_%';
-- select * from public.generations order by created_at desc limit 5;
