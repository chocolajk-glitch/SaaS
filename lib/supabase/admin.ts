/**
 * lib/supabase/admin.ts
 * ----------------------------------------
 * 用 service_role key 创建的 Supabase 客户端
 * 绕过 RLS,有完整数据库权限
 * 只能服务端用,绝不能 import 到 client 组件
 * ----------------------------------------
 */

import { createClient } from "@supabase/supabase-js";

let adminInstance: ReturnType<typeof createClient> | null = null;

export function createAdminClient() {
  if (adminInstance) return adminInstance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase URL 或 SERVICE_ROLE_KEY 未配置");
  }

  adminInstance = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminInstance;
}
