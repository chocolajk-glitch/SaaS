import Link from "next/link";
import { Sparkles } from "lucide-react";

const cols = [
  {
    title: "产品",
    links: [
      { label: "功能", href: "/#features" },
      { label: "使用场景", href: "/#scenarios" },
      { label: "定价", href: "/pricing" },
    ],
  },
  {
    title: "资源",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "更新日志", href: "#" },
      { label: "帮助中心", href: "#" },
    ],
  },
  {
    title: "公司",
    links: [
      { label: "关于我们", href: "#" },
      { label: "隐私政策", href: "#" },
      { label: "服务条款", href: "#" },
    ],
  },
];

export function WwwFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span>LaunchKit</span>
            </Link>
            <p className="mt-4 text-sm text-neutral-600 max-w-xs">
              为独立开发者和内容团队打造的 AI 营销文案工作台,5 分钟产出可发布的高转化文案。
            </p>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-sm text-neutral-900 mb-4">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-neutral-600 hover:text-neutral-900"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-neutral-200 flex flex-col md:flex-row justify-between gap-4">
          <p className="text-sm text-neutral-500">© 2026 LaunchKit. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-neutral-500">
            <Link href="#" className="hover:text-neutral-900">Twitter</Link>
            <Link href="#" className="hover:text-neutral-900">GitHub</Link>
            <Link href="#" className="hover:text-neutral-900">LinkedIn</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
