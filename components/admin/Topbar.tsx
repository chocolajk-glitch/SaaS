import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";

export function AdminTopbar() {
  return (
    <header className="h-16 border-b border-neutral-200 bg-white px-6 flex items-center justify-between">
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input
            placeholder="搜索用户、订单、生成记录..."
            className="pl-10 bg-neutral-50 border-transparent"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Badge tone="warning" className="hidden md:inline-flex">测试环境</Badge>
        <button className="relative p-2 hover:bg-neutral-100 rounded-lg">
          <Bell className="w-5 h-5 text-neutral-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
          <Avatar fallback="EL" />
          <div className="hidden md:block">
            <div className="text-sm font-medium text-neutral-900">Eva Liu</div>
            <div className="text-xs text-neutral-500">超级管理员</div>
          </div>
        </div>
      </div>
    </header>
  );
}
