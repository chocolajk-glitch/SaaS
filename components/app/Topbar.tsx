"use client";

import { Bell } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

interface AppTopbarProps {
  displayName: string;
  initials: string;
  plan: string;
  email: string;
}

export function AppTopbar({ displayName, initials, plan, email }: AppTopbarProps) {
  return (
    <header className="h-16 border-b border-neutral-200 bg-white px-6 flex items-center justify-between">
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Input
            placeholder="搜索历史文案、模板..."
            className="bg-neutral-50 border-transparent"
            disabled
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 hover:bg-neutral-100 rounded-lg">
          <Bell className="w-5 h-5 text-neutral-600" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-sm font-semibold">
            {initials}
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-neutral-900">{displayName}</div>
            <div className="text-xs text-neutral-500 flex items-center gap-1">
              <Badge tone={plan === "FREE" ? "neutral" : "brand"} className="text-[10px] py-0">
                {plan}
              </Badge>
              <span>{email}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
