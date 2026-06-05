import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Loader2 className="w-10 h-10 text-brand-500 mx-auto animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">加载管理后台数据...</p>
      </div>
    </div>
  );
}
