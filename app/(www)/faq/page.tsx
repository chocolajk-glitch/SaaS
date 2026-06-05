"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const categories = ["全部", "账户与计费", "产品功能", "支付与订阅", "数据与安全"];

const faqs = [
  {
    category: "账户与计费",
    q: "如何注册 LaunchKit 账号?",
    a: "访问 /register 页面,使用邮箱 + 密码即可注册,或选择 Google/GitHub 第三方登录。整个过程 30 秒即可完成。",
  },
  {
    category: "账户与计费",
    q: "忘记密码怎么办?",
    a: "在登录页点击「忘记密码」,输入注册邮箱,我们会发送重置链接,链接 30 分钟内有效。",
  },
  {
    category: "产品功能",
    q: "支持哪些投放渠道?",
    a: "目前支持官网落地页、小红书、朋友圈、抖音、邮件、公众号 6 个渠道,后续会增加更多。",
  },
  {
    category: "产品功能",
    q: "生成一次需要多久?",
    a: "基于最新大模型,平均 3 秒内返回结果。复杂请求最长不超过 15 秒。",
  },
  {
    category: "产品功能",
    q: "生成的内容不满意可以重生成吗?",
    a: "可以。每次生成都不消耗额外额度(在每日限额内),可以反复调整输入信息重新生成。",
  },
  {
    category: "支付与订阅",
    q: "免费版和付费版的区别?",
    a: "免费版每日 3 次生成、历史保留 30 天;Pro 版不限次数、永久历史、可商用。详细对比见定价页。",
  },
  {
    category: "支付与订阅",
    q: "支持哪些支付方式?",
    a: "支持支付宝、微信支付、Visa / Mastercard / Amex 信用卡,所有支付由 Stripe 安全保障。",
  },
  {
    category: "支付与订阅",
    q: "可以取消订阅吗?",
    a: "可以随时取消。在套餐页点击「管理订阅」即可,取消后仍可使用至当期结束。",
  },
  {
    category: "支付与订阅",
    q: "有团队套餐吗?",
    a: "有。Team 套餐支持 5 人协作,共享历史记录,适合代运营工作室和小型团队。",
  },
  {
    category: "数据与安全",
    q: "我的生成数据会被用于训练吗?",
    a: "不会。所有生成数据严格保密,不会用于任何模型训练,也不会分享给第三方。",
  },
  {
    category: "数据与安全",
    q: "数据存在哪里?",
    a: "我们使用 Supabase 提供企业级云数据库,数据加密存储、传输 HTTPS 加密,符合 GDPR 标准。",
  },
];

export default function FaqPage() {
  const [activeCat, setActiveCat] = useState("全部");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.q || null);
  const [query, setQuery] = useState("");

  const filtered = faqs.filter((f) => {
    const matchCat = activeCat === "全部" || f.category === activeCat;
    const matchQuery = !query || f.q.includes(query) || f.a.includes(query);
    return matchCat && matchQuery;
  });

  return (
    <>
      <section className="py-20 bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <Badge tone="brand" className="mb-4">帮助中心</Badge>
          <h1 className="text-5xl font-bold text-neutral-900">常见问题</h1>
          <p className="mt-4 text-neutral-600">没找到答案?在页面底部联系我们的客服团队。</p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              placeholder="搜索问题..."
              className="pl-10 h-12"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCat(c)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
                  activeCat === c
                    ? "bg-brand-600 text-white"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-neutral-500">没有找到相关问题</p>
              </Card>
            ) : (
              filtered.map((f) => (
                <Card key={f.q} className="overflow-hidden">
                  <button
                    onClick={() => setOpenId(openId === f.q ? null : f.q)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-neutral-50"
                  >
                    <div className="flex items-center gap-3">
                      <Badge tone="neutral" className="shrink-0">{f.category}</Badge>
                      <span className="font-medium text-neutral-900">{f.q}</span>
                    </div>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-neutral-400 transition-transform shrink-0",
                        openId === f.q && "rotate-180"
                      )}
                    />
                  </button>
                  {openId === f.q && (
                    <div className="px-5 pb-5 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-4">
                      {f.a}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-20 bg-neutral-50">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-bold text-neutral-900">还是没有解决?</h2>
          <p className="mt-3 text-neutral-600">我们 7x24 小时在线,平均 5 分钟内回复。</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline">联系客服</Button>
            <Link href="/register"><Button>立即开始</Button></Link>
          </div>
        </div>
      </section>
    </>
  );
}
