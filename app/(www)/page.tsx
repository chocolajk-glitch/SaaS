import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  BarChart3,
  Globe,
  PenTool,
  MessageSquare,
  ShoppingBag,
  Mail,
  BookOpen,
  Check,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

const logos = ["Notion", "Vercel", "Linear", "Stripe", "Figma", "Loom", "Webflow"];

const features = [
  {
    icon: Sparkles,
    title: "结构化输入",
    desc: "产品名、卖点、受众、渠道一一填入,告别盲猜 prompt。",
  },
  {
    icon: Target,
    title: "多渠道适配",
    desc: "官网、小红书、抖音、朋友圈、邮件,一次输入多端产出。",
  },
  {
    icon: Zap,
    title: "3 秒生成",
    desc: "基于最新大模型,平均 3 秒内返回 5 版可发布文案。",
  },
  {
    icon: BarChart3,
    title: "历史可追溯",
    desc: "所有生成结果自动保存,随时翻看、复用、迭代。",
  },
  {
    icon: Globe,
    title: "多语气风格",
    desc: "专业、活泼、幽默、真诚、紧迫,一键切换。",
  },
  {
    icon: PenTool,
    title: "可二次编辑",
    desc: "生成结果不满意的当场改,改完再发布。",
  },
];

const scenarios = [
  {
    icon: ShoppingBag,
    title: "电商详情页",
    desc: "产品卖点 → 5 版主图文案",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: MessageSquare,
    title: "小红书种草",
    desc: "产品介绍 → 3 版爆款笔记",
    color: "from-red-500 to-orange-500",
  },
  {
    icon: BookOpen,
    title: "公众号推文",
    desc: "主题思路 → 完整长文 + 标题",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Mail,
    title: "EDM 邮件",
    desc: "活动信息 → 主题 + 正文 + CTA",
    color: "from-blue-500 to-indigo-500",
  },
];

const steps = [
  { num: "01", title: "填入产品信息", desc: "产品名、卖点、目标用户、投放渠道" },
  { num: "02", title: "选择语气风格", desc: "专业 / 活泼 / 幽默 / 真诚 / 紧迫" },
  { num: "03", title: "一键生成文案", desc: "3 秒拿到 5 版可发布的高质量内容" },
];

const testimonials = [
  {
    name: "陈一鸣",
    role: "独立开发者 · 上线了 3 款 SaaS",
    avatar: "陈",
    content: "以前写小红书要憋一下午,现在 5 分钟能产出 10 版,挑一版微调就能发。",
  },
  {
    name: "林小雨",
    role: "新消费品牌 · 内容运营",
    avatar: "林",
    content: "朋友圈、公众号、抖音的文案风格完全不同,LaunchKit 真的能一鱼三吃。",
  },
  {
    name: "周野",
    role: "代运营工作室 · 主理人",
    avatar: "周",
    content: "团队人均产能提升 3 倍,客户续约率反而提高了,因为交付更快了。",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 text-center">
          <Badge tone="brand" className="mb-6">
            <Sparkles className="w-3 h-3 mr-1" />
            已为 12,000+ 创作者节省 80% 文案时间
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            5 分钟产出
            <br />
            <span className="gradient-text">可发布的营销文案</span>
          </h1>
          <p className="mt-6 text-lg text-neutral-600 max-w-2xl mx-auto">
            填入产品信息,选择渠道与语气,AI 一次生成主标题、副标题、CTA 与多版短文案。
            告别反复调试 prompt,告别写作焦虑。
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <Button size="lg">
                免费开始使用
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline">查看定价</Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-neutral-500">
            无需信用卡 · 每日 3 次免费生成 · 30 秒上手
          </p>

          {/* Logo cloud */}
          <div className="mt-20">
            <p className="text-sm text-neutral-500 mb-6">受到来自全球团队的信任</p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60">
              {logos.map((l) => (
                <span key={l} className="text-lg font-semibold text-neutral-400">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge tone="brand" className="mb-4">核心能力</Badge>
            <h2 className="text-4xl font-bold text-neutral-900">
              不是 prompt 工具,是营销工作台
            </h2>
            <p className="mt-4 text-neutral-600">
              围绕"产出可发布文案"这个目标,把每一处不必要的摩擦都去掉。
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <Card key={f.title} className="p-6 hover:shadow-card transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900">{f.title}</h3>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Scenarios */}
      <section id="scenarios" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge tone="brand" className="mb-4">使用场景</Badge>
            <h2 className="text-4xl font-bold text-neutral-900">
              一次输入,多端产出
            </h2>
            <p className="mt-4 text-neutral-600">
              同样的产品信息,适配不同平台的语言风格与内容调性。
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {scenarios.map((s) => (
              <Card key={s.title} className="overflow-hidden hover:shadow-card transition-all hover:-translate-y-1 cursor-pointer">
                <div className={`h-32 bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-10 h-10 text-white" />
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-neutral-900">{s.title}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{s.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge tone="brand" className="mb-4">使用流程</Badge>
            <h2 className="text-4xl font-bold text-neutral-900">3 步拿到可用文案</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div key={s.num} className="relative">
                <div className="text-6xl font-extrabold text-brand-100">{s.num}</div>
                <h3 className="mt-2 text-xl font-semibold text-neutral-900">{s.title}</h3>
                <p className="mt-2 text-neutral-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge tone="brand" className="mb-4">用户反馈</Badge>
            <h2 className="text-4xl font-bold text-neutral-900">真实创作者的选择</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card key={t.name} className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-neutral-700 leading-relaxed">"{t.content}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900">{t.name}</div>
                    <div className="text-sm text-neutral-500">{t.role}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="py-24 bg-neutral-50">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <Badge tone="brand" className="mb-4">简单定价</Badge>
          <h2 className="text-4xl font-bold text-neutral-900 mb-4">永远免费试用,按需升级</h2>
          <p className="text-neutral-600 mb-12">免费用户每日 3 次生成,Pro 用户不限次数,可商用。</p>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <Card className="p-8 text-left">
              <h3 className="font-semibold text-neutral-900">Free</h3>
              <div className="mt-4 text-4xl font-bold">¥0</div>
              <p className="text-sm text-neutral-500 mt-1">永久免费</p>
              <ul className="mt-6 space-y-3 text-sm text-neutral-600">
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />每日 3 次生成</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />历史记录 30 天</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />基础语气风格</li>
              </ul>
            </Card>
            <Card className="p-8 text-left border-brand-300 ring-1 ring-brand-300 relative">
              <Badge tone="brand" className="absolute -top-3 left-8">推荐</Badge>
              <h3 className="font-semibold text-neutral-900">Pro</h3>
              <div className="mt-4 text-4xl font-bold">¥99<span className="text-lg text-neutral-500 font-normal">/月</span></div>
              <p className="text-sm text-neutral-500 mt-1">年付 ¥990,省 17%</p>
              <ul className="mt-6 space-y-3 text-sm text-neutral-600">
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />不限次数生成</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />历史永久保存</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />全部语气风格</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />可商用授权</li>
              </ul>
            </Card>
          </div>
          <Link href="/pricing" className="inline-block mt-8">
            <Button variant="outline">查看完整定价 <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-12 md:p-16 text-center text-white">
            <h2 className="text-4xl md:text-5xl font-bold">今天就开始,告别文案焦虑</h2>
            <p className="mt-4 text-brand-100 max-w-xl mx-auto">
              30 秒注册,5 分钟拿到第一篇可发布的文案。
            </p>
            <div className="mt-8">
              <Link href="/register">
                <Button size="lg" className="bg-white text-brand-700 hover:bg-neutral-100">
                  免费开始使用 <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
