export type Plan = "free" | "pro" | "team";
export type GenerationStatus = "success" | "failed" | "pending";
export type Channel = "官网" | "朋友圈" | "小红书" | "抖音" | "邮件" | "公众号";
export type Tone = "专业" | "活泼" | "幽默" | "真诚" | "紧迫";

export interface User {
  id: string;
  email: string;
  name: string;
  plan: Plan;
  role: "user" | "admin";
  status: "active" | "banned";
  createdAt: string;
  lastActiveAt: string;
  generationCount: number;
}

export interface Generation {
  id: string;
  userId: string;
  userEmail: string;
  productName: string;
  productDesc: string;
  audience: string;
  channel: Channel;
  tone: Tone;
  status: GenerationStatus;
  result: {
    headline: string;
    subheadline: string;
    cta: string;
    shortCopies: string[];
    longCopy: string;
  };
  createdAt: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  plan: Plan;
  cycle: "monthly" | "yearly";
  amountCents: number;
  status: "paid" | "refunded" | "failed" | "pending";
  createdAt: string;
}

export const mockUsers: User[] = [
  {
    id: "u_001",
    email: "alice@startup.io",
    name: "Alice Chen",
    plan: "pro",
    role: "user",
    status: "active",
    createdAt: "2026-03-12T08:23:00Z",
    lastActiveAt: "2026-06-04T03:11:00Z",
    generationCount: 142,
  },
  {
    id: "u_002",
    email: "bob@studio.co",
    name: "Bob Wang",
    plan: "team",
    role: "user",
    status: "active",
    createdAt: "2026-02-04T10:00:00Z",
    lastActiveAt: "2026-06-03T22:48:00Z",
    generationCount: 318,
  },
  {
    id: "u_003",
    email: "carol@indie.dev",
    name: "Carol Li",
    plan: "free",
    role: "user",
    status: "active",
    createdAt: "2026-05-21T14:11:00Z",
    lastActiveAt: "2026-06-04T01:32:00Z",
    generationCount: 12,
  },
  {
    id: "u_004",
    email: "dan@brand.com",
    name: "Dan Zhang",
    plan: "pro",
    role: "user",
    status: "banned",
    createdAt: "2026-01-09T09:14:00Z",
    lastActiveAt: "2026-04-12T07:11:00Z",
    generationCount: 88,
  },
  {
    id: "u_005",
    email: "eva@content.io",
    name: "Eva Liu",
    plan: "team",
    role: "admin",
    status: "active",
    createdAt: "2025-12-20T11:30:00Z",
    lastActiveAt: "2026-06-04T05:00:00Z",
    generationCount: 502,
  },
  {
    id: "u_006",
    email: "frank@demo.cn",
    name: "Frank Zhao",
    plan: "free",
    role: "user",
    status: "active",
    createdAt: "2026-05-30T15:22:00Z",
    lastActiveAt: "2026-06-02T12:08:00Z",
    generationCount: 5,
  },
];

export const mockGenerations: Generation[] = [
  {
    id: "g_001",
    userId: "u_001",
    userEmail: "alice@startup.io",
    productName: "NotebookLM 笔记助手",
    productDesc: "一键把 PDF 和视频转成可对话的 AI 笔记",
    audience: "研究生、自学者",
    channel: "小红书",
    tone: "活泼",
    status: "success",
    result: {
      headline: "读论文不再头秃,NotebookLM 让 AI 替你啃书",
      subheadline: "上传 PDF,3 分钟生成可对话的精华笔记",
      cta: "立即免费试用",
      shortCopies: [
        "📚 论文太长看不完?AI 帮你提炼重点,直接问答!",
        "🎓 研究生神器:把 200 页论文压缩成 5 分钟对话",
        "💡 自学党狂喜:边看边问,像有个 24h 在线老师",
      ],
      longCopy:
        "还在为读不完的论文发愁吗?NotebookLM 上传任意 PDF,AI 自动生成可对话的精华笔记。问它概念、问它逻辑、问它结论,像和学霸面对面讨论。0 基础也能秒变领域专家。",
    },
    createdAt: "2026-06-04T03:11:00Z",
  },
  {
    id: "g_002",
    userId: "u_002",
    userEmail: "bob@studio.co",
    productName: "智能奶茶点单小程序",
    productDesc: "3 秒点单,会员自动积分",
    audience: "18-30 岁奶茶爱好者",
    channel: "朋友圈",
    tone: "真诚",
    status: "success",
    result: {
      headline: "夏天第一杯奶茶,会员价立减 5 元",
      subheadline: "扫码点单,3 秒到取餐口",
      cta: "立即领取",
      shortCopies: [
        "🍵 新品上市:杨枝甘露第二杯半价",
        "❄️ 冰镇杨梅汁,夏日解暑神器",
        "💎 会员日:全场满 30 减 8",
      ],
      longCopy:
        "推荐一家我私藏很久的奶茶店,小程序点单 3 秒搞定,不用排队不用等。出杯快、口味多、会员还能积分抵现。这杯夏天的快乐,你值得拥有。",
    },
    createdAt: "2026-06-03T18:24:00Z",
  },
  {
    id: "g_003",
    userId: "u_003",
    userEmail: "carol@indie.dev",
    productName: "独立开发者社群",
    productDesc: "每周一次产品迭代直播",
    audience: "独立开发者",
    channel: "公众号",
    tone: "专业",
    status: "success",
    result: {
      headline: "从 0 到 1 跑通第一个 SaaS,我们用了 90 天",
      subheadline: "30+ 独立开发者的真实迭代记录",
      cta: "加入社群",
      shortCopies: [
        "🚀 90 天,从 idea 到月入 1 万的完整复盘",
        "📊 真实数据:留存、转化、复购全部公开",
        "🛠️ 工具链分享:从代码到部署的整套方案",
      ],
      longCopy:
        "我们做了一件看似不可能的事:把 30+ 独立开发者的真实创业过程,全部公开记录。从产品定位、技术选型,到获客、付费转化,每一周的进展都有数据、有截图、有复盘。这不只是教程,是一份真实的创业日志。",
    },
    createdAt: "2026-06-03T14:02:00Z",
  },
  {
    id: "g_004",
    userId: "u_002",
    userEmail: "bob@studio.co",
    productName: "AI 客服系统",
    productDesc: "7x24 小时智能应答,人工接管无缝衔接",
    audience: "电商客服",
    channel: "邮件",
    tone: "专业",
    status: "failed",
    result: {
      headline: "",
      subheadline: "",
      cta: "",
      shortCopies: [],
      longCopy: "",
    },
    createdAt: "2026-06-03T10:18:00Z",
  },
  {
    id: "g_005",
    userId: "u_005",
    userEmail: "eva@content.io",
    productName: "夏日冰丝凉席",
    productDesc: "A 类母婴级面料,可机洗",
    audience: "年轻宝妈",
    channel: "抖音",
    tone: "活泼",
    status: "success",
    result: {
      headline: "宝宝也能用的凉席!这个夏天终于能睡好觉了",
      subheadline: "A 类母婴级冰丝面料,凉而不冰",
      cta: "点击购买",
      shortCopies: [
        "👶 母婴级安全认证,宝宝睡得香妈妈更安心",
        "❄️ 凉感系数提升 40%,一整夜不闷热",
        "🧺 可机洗不变形,懒妈也能轻松打理",
      ],
      longCopy:
        "还在为宝宝夏夜翻来覆去睡不好发愁?这款 A 类母婴级冰丝凉席,凉感系数比普通凉席高 40%,凉而不冰,最适合宝宝娇嫩肌肤。整张可机洗,解放妈妈双手。",
    },
    createdAt: "2026-06-02T22:11:00Z",
  },
  {
    id: "g_006",
    userId: "u_001",
    userEmail: "alice@startup.io",
    productName: "SaaS 落地页模板",
    productDesc: "5 分钟上线一个高转化落地页",
    audience: "B2B SaaS 创始人",
    channel: "官网",
    tone: "专业",
    status: "success",
    result: {
      headline: "5 分钟上线一个高转化落地页",
      subheadline: "为 SaaS 团队量身打造的组件库",
      cta: "免费试用",
      shortCopies: [
        "🎨 50+ 经 A/B 测试验证的高转化模块",
        "⚡ Vercel 一键部署,无需运维",
        "📱 全响应式,移动端转化率提升 35%",
      ],
      longCopy:
        "我们调研了 200+ 顶级 SaaS 落地页,提炼出 50+ 经过 A/B 测试验证的模块。从 Hero、Feature、Testimonial 到 Pricing,所有组件开箱即用。",
    },
    createdAt: "2026-06-02T15:00:00Z",
  },
];

export const mockOrders: Order[] = [
  {
    id: "o_001",
    userId: "u_001",
    userEmail: "alice@startup.io",
    plan: "pro",
    cycle: "monthly",
    amountCents: 9900,
    status: "paid",
    createdAt: "2026-06-01T08:23:00Z",
  },
  {
    id: "o_002",
    userId: "u_002",
    userEmail: "bob@studio.co",
    plan: "team",
    cycle: "yearly",
    amountCents: 199900,
    status: "paid",
    createdAt: "2026-05-28T11:14:00Z",
  },
  {
    id: "o_003",
    userId: "u_006",
    userEmail: "frank@demo.cn",
    plan: "pro",
    cycle: "monthly",
    amountCents: 9900,
    status: "pending",
    createdAt: "2026-06-04T04:55:00Z",
  },
  {
    id: "o_004",
    userId: "u_003",
    userEmail: "carol@indie.dev",
    plan: "pro",
    cycle: "monthly",
    amountCents: 9900,
    status: "failed",
    createdAt: "2026-06-02T07:18:00Z",
  },
  {
    id: "o_005",
    userId: "u_004",
    userEmail: "dan@brand.com",
    plan: "team",
    cycle: "yearly",
    amountCents: 199900,
    status: "refunded",
    createdAt: "2026-04-10T09:32:00Z",
  },
];

export const mockDashboardStats = {
  totalUsers: 6,
  proUsers: 2,
  teamUsers: 2,
  totalGenerations: mockGenerations.length,
  successRate: 0.83,
  monthlyRevenue: 9900 + 199900,
  conversionRate: 0.18,
  dailyActive: 4,
};
