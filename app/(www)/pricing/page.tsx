"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

type Cycle = "monthly" | "yearly";

const plans = [
  {
    name: "Free",
    desc: "个人体验",
    monthly: 0,
    yearly: 0,
    features: [
      { text: "每日 3 次生成", included: true },
      { text: "历史记录 30 天", included: true },
      { text: "5 种基础语气", included: true },
      { text: "6 个投放渠道", included: true },
      { text: "不限制生成次数", included: false },
      { text: "可商用授权", included: false },
      { text: "团队协作", included: false },
    ],
    cta: "免费开始",
    highlight: false,
  },
  {
    name: "Pro",
    desc: "个人深度使用",
    monthly: 99,
    yearly: 82,
    features: [
      { text: "每日 3 次生成", included: true },
      { text: "历史记录 30 天", included: true },
      { text: "5 种基础语气", included: true },
      { text: "6 个投放渠道", included: true },
      { text: "不限制生成次数", included: true },
      { text: "可商用授权", included: true },
      { text: "团队协作", included: false },
    ],
    cta: "升级到 Pro",
    highlight: true,
  },
  {
    name: "Team",
    desc: "小团队协作",
    monthly: 299,
    yearly: 249,
    features: [
      { text: "包含 Pro 所有功能", included: true },
      { text: "历史记录 30 天", included: true },
      { text: "5 种基础语气", included: true },
      { text: "6 个投放渠道", included: true },
      { text: "不限制生成次数", included: true },
      { text: "可商用授权", included: true },
      { text: "团队协作(5 人)", included: true },
    ],
    cta: "升级到 Team",
    highlight: false,
  },
];

const faqs = [
  { q: "免费版有什么限制?", a: "每日可生成 3 次,历史记录保留 30 天。不限制渠道、语气等基础功能。" },
  { q: "可以随时取消订阅吗?", a: "可以。在套餐页随时取消,取消后仍可使用至当期结束。" },
  { q: "生成的内容归谁所有?", a: "归你所有。Pro 及以上套餐授予可商用授权,你可以直接用于商业用途。" },
  { q: "支持哪些支付方式?", a: "支持支付宝、微信支付、Visa / Mastercard / Amex 信用卡。" },
  { q: "团队套餐怎么计费?", a: "团队套餐按席位计费,可在管理后台增减成员。" },
];

export default function PricingPage() {
  const [cycle, setCycle] = useState<Cycle>("yearly");

  return (
    <>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <Badge tone="brand" className="mb-4">定价</Badge>
          <h1 className="text-5xl font-bold text-neutral-900">简单透明的定价</h1>
          <p className="mt-4 text-neutral-600 max-w-xl mx-auto">
            免费版即可体验完整功能,按需升级解锁更多权益。
          </p>

          <div className="mt-8 inline-flex p-1 bg-neutral-100 rounded-lg">
            <button
              onClick={() => setCycle("monthly")}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                cycle === "monthly" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600"
              )}
            >
              月付
            </button>
            <button
              onClick={() => setCycle("yearly")}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                cycle === "yearly" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600"
              )}
            >
              年付 <span className="text-emerald-600 text-xs">省 17%</span>
            </button>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((p) => (
              <Card
                key={p.name}
                className={cn(
                  "p-8 relative",
                  p.highlight && "border-brand-300 ring-1 ring-brand-300"
                )}
              >
                {p.highlight && (
                  <Badge tone="brand" className="absolute -top-3 left-8">最受欢迎</Badge>
                )}
                <div>
                  <h3 className="text-xl font-semibold text-neutral-900">{p.name}</h3>
                  <p className="text-sm text-neutral-500 mt-1">{p.desc}</p>
                </div>
                <div className="mt-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">¥{cycle === "monthly" ? p.monthly : p.yearly}</span>
                    {p.monthly > 0 && <span className="text-neutral-500">/月</span>}
                  </div>
                  {p.yearly > 0 && cycle === "yearly" && (
                    <p className="text-xs text-neutral-500 mt-1">
                      按年付费 ¥{p.yearly * 12} / 年
                    </p>
                  )}
                </div>
                <Link href="/register" className="block mt-6">
                  <Button
                    className="w-full"
                    variant={p.highlight ? "primary" : "outline"}
                  >
                    {p.cta}
                  </Button>
                </Link>
                <ul className="mt-8 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li
                      key={f.text}
                      className={cn(
                        "flex gap-2",
                        f.included ? "text-neutral-700" : "text-neutral-400 line-through"
                      )}
                    >
                      <Check
                        className={cn(
                          "w-4 h-4 shrink-0 mt-0.5",
                          f.included ? "text-emerald-500" : "text-neutral-300"
                        )}
                      />
                      {f.text}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-neutral-50">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold text-center mb-12">定价常见问题</h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <Card key={f.q} className="p-6">
                <h4 className="font-semibold text-neutral-900">{f.q}</h4>
                <p className="mt-2 text-sm text-neutral-600">{f.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Sparkles className="w-10 h-10 text-brand-600 mx-auto" />
          <h2 className="mt-4 text-3xl font-bold text-neutral-900">还有疑问?</h2>
          <p className="mt-2 text-neutral-600">联系我们的产品顾问,1 对 1 解答你的疑问。</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/faq"><Button variant="outline">查看 FAQ</Button></Link>
            <Link href="/register"><Button>立即开始</Button></Link>
          </div>
        </div>
      </section>
    </>
  );
}
