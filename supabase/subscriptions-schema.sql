-- ============================================
-- LaunchKit · Subscriptions Table
-- 在 Supabase Dashboard → SQL Editor 跑
-- ============================================

-- 0. 清理
drop trigger if exists on_subscription_updated on public.subscriptions;
drop policy if exists "Users can view own subscriptions" on public.subscriptions;
drop policy if exists "Admins can view all subscriptions" on public.subscriptions;
drop table if exists public.subscriptions;

-- 1. 创建 subscriptions 表
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  stripe_price_id text,
  status text not null default 'incomplete' check (status in (
    'incomplete', 'incomplete_expired', 'trialing', 'active',
    'past_due', 'canceled', 'unpaid', 'paused'
  )),
  plan text not null default 'free' check (plan in ('free', 'pro', 'team')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 索引
create unique index subscriptions_user_id_unique on public.subscriptions(user_id);
create index subscriptions_stripe_customer_idx on public.subscriptions(stripe_customer_id);
create index subscriptions_status_idx on public.subscriptions(status);

-- 3. 启用 RLS
alter table public.subscriptions enable row level security;

-- 4. RLS 策略
create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Admins can view all subscriptions"
  on public.subscriptions for select
  using (public.is_admin());

-- 5. updated_at 触发器
create trigger on_subscription_updated
  before update on public.subscriptions
  for each row execute procedure public.handle_updated_at();

-- ============================================
-- 验证
-- ============================================
-- select * from public.subscriptions;
-- select tgname, tgrelid::regclass from pg_trigger where tgname = 'on_subscription_updated';
