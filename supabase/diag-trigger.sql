-- ============================================
-- Trigger Diagnostic · 在 Supabase SQL Editor 跑
-- ============================================

-- 1. 列出所有 trigger
select
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  tgenabled as enabled,
  tgtype,
  proname as function_name
from pg_trigger t
join pg_proc p on t.tgfoid = p.oid
where tgname like 'on_%'
order by tgname;

-- 2. 列出所有相关 function
select
  n.nspname as schema,
  p.proname as function_name,
  p.prosecdef as is_security_definer
from pg_proc p
join pg_namespace n on p.pronamespace = n.oid
where n.nspname = 'public'
  and p.proname in ('handle_new_user', 'handle_updated_at', 'protect_role_plan', 'is_admin')
order by p.proname;

-- 3. 看 auth schema 的 user 表当前有多少用户
select count(*) as auth_users_count from auth.users;

-- 4. 看 profiles 表当前有多少条
select count(*) as profiles_count from public.profiles;
