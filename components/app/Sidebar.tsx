"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  PenSquare,
  History,
  CreditCard,
  Settings,
  LogOut,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/client";

const nav = [
  { href: "/dashboard", label: "生成工作台", icon: PenSquare },
  { href: "/history", label: "历史记录", icon: History },
  { href: "/billing", label: "套餐与账单", icon: CreditCard },
];

interface AppSidebarProps {
  plan: string;
  email: string;
  displayName: string;
  initials: string;
}

export function AppSidebar({ plan, email, displayName, initials }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const isPro = plan !== "FREE";

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="hidden lg:flex w-60 shrink-0 border-r border-neutral-200 bg-white flex-col">
      <div className="h-16 px-6 flex items-center border-b border-neutral-200">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span>LaunchKit</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-neutral-700 hover:bg-neutral-100"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-neutral-200 space-y-1">
        <div className="px-3 py-3 rounded-lg bg-gradient-to-br from-brand-50 to-brand-100 border border-brand-200">
          <div className="flex items-center gap-2 mb-1">
            <Badge tone={isPro ? "brand" : "neutral"}>{plan}</Badge>
            <span className="text-xs text-neutral-600">
              {isPro ? "无限生成" : "每日 3 次"}
            </span>
          </div>
          <p className="text-xs text-neutral-600 mb-2">
            {isPro ? "感谢支持" : "升级 Pro 解锁无限生成"}
          </p>
          {!isPro && (
            <Link
              href="/billing"
              className="text-xs font-medium text-brand-700 hover:underline"
            >
              立即升级 →
            </Link>
          )}
        </div>
        <div className="px-3 py-2 flex items-center gap-2 text-xs text-neutral-500">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-neutral-900 truncate">{displayName}</div>
            <div className="truncate">{email}</div>
          </div>
        </div>
        <Link
          href="#"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-700 hover:bg-neutral-100"
        >
          <Settings className="w-4 h-4" />
          设置
        </Link>
        <Link
          href="#"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-700 hover:bg-neutral-100"
        >
          <HelpCircle className="w-4 h-4" />
          帮助
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-700 hover:bg-neutral-100"
        >
          <LogOut className="w-4 h-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}
