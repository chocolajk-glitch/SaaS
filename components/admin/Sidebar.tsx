"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const isActive = pathname === "/admin";

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="hidden lg:flex w-60 shrink-0 border-r border-neutral-200 bg-neutral-900 text-neutral-300 flex-col">
      <div className="h-16 px-6 flex items-center border-b border-neutral-800">
        <Link href="/admin" className="flex items-center gap-2 font-bold text-lg text-white">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span>LaunchKit Admin</span>
        </Link>
      </div>

      <nav className="flex-1 p-3">
        <Link
          href="/admin"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            isActive
              ? "bg-brand-600 text-white"
              : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
          )}
        >
          <Shield className="w-4 h-4" />
          管理后台
        </Link>
      </nav>

      <div className="p-3 border-t border-neutral-800 space-y-1">
        <Link
          href="#"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white"
        >
          <Settings className="w-4 h-4" />
          系统设置
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white"
        >
          <LogOut className="w-4 h-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}
