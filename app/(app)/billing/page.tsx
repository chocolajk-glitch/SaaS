"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Check, Sparkles, ArrowRight, CreditCard, Calendar, Download, Loader2, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type Cycle = "monthly" | "yearly";

const plans = [
  {
    code: "free",
    name: "Free",
    desc: "个人体验",
    monthly: 0,
    yearly: 0,
    features: ["每日 3 次生成", "历史记录 30 天", "5 种基础语气", "6 个投放渠道"],
  },
  {
    code: "pro",
    name: "Pro",
    desc: "个人深度使用",
    monthly: 99,
    yearly: 990,
    features: ["不限次数生成", "历史永久保存", "全部语气风格", "可商用授权", "优先客服支持"],
  },
];

interface Subscription {
  id: string;
  status: string;
  plan: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

function BillingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justSucceeded = searchParams.get("success") === "true";
  const wasCanceled = searchParams.get("canceled") === "true";

  const [cycle, setCycle] = useState<Cycle>("yearly");
  const [userPlan, setUserPlan] = useState<string>("free");
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(justSucceeded);

  const supabase = createClient();

  const fetchData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .eq("id", user.id)
        .single();
      if (profile) setUserPlan(profile.plan);

      const { data: sub } = await supabase
        .from("subscriptions")
        .select("id, status, plan, current_period_end, cancel_at_period_end")
        .eq("user_id", user.id)
        .maybeSingle();
      if (sub) setSubscription(sub as Subscription);
    } catch (err) {
      console.error("fetchData error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (justSucceeded) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
        const url = new URL(window.location.href);
        url.searchParams.delete("success");
        url.searchParams.delete("session_id");
        router.replace(url.pathname);
      }, 5000);

      let attempts = 0;
      const poll = setInterval(async () => {
        attempts++;
        await fetchData();
        if (attempts >= 5) clearInterval(poll);
      }, 1500);

      return () => {
        clearTimeout(timer);
        clearInterval(poll);
      };
    }
  }, [justSucceeded, router]);

  const handleUpgrade = async () => {
    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setCheckoutError(data.error || "创建支付会话失败");
        setCheckoutLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "网络错误");
      setCheckoutLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setPortalLoading(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/billing-portal", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setCheckoutError(data.error || "打开管理面板失败");
        setPortalLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "网络错误");
      setPortalLoading(false);
    }
  };

  const currentPlan = subscription?.plan || userPlan;
  const isPro = currentPlan === "pro" || currentPlan === "team";

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900">套餐与账单</h1>
        <p className="mt-1 text-sm text-neutral-600">管理你的订阅计划,查看历史订单。</p>
      </div>

      {showSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3 animate-fade-in">
          <div className="text-emerald-500 mt-0.5">🎉</div>
          <div className="flex-1">
            <div className="text-sm font-medium text-emerald-900">支付成功!</div>
            <div className="text-sm text-emerald-700 mt-1">
              正在升级到 Pro... 几秒后刷新可见
            </div>
          </div>
          <button
            onClick={() => setShowSuccess(false)}
            className="text-emerald-400 hover:text-emerald-600"
          >
            ✕
          </button>
        </div>
      )}

      {wasCanceled && !showSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          支付已取消,你的订阅没有变化。
        </div>
      )}

      {checkoutError && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
          <div className="text-red-500 mt-0.5">⚠️</div>
          <div className="flex-1">
            <div className="text-sm font-medium text-red-900">支付启动失败</div>
            <div className="text-sm text-red-700 mt-1">{checkoutError}</div>
          </div>
          <button
            onClick={() => setCheckoutError(null)}
            className="text-red-400 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      )}

      {isPro && subscription && (
        <Card className="p-6 mb-6 bg-gradient-to-br from-brand-50 to-white border-brand-200">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-brand-600" />
                <span className="font-semibold text-neutral-900">当前套餐</span>
                <Badge tone="brand">PRO</Badge>
                {subscription.cancel_at_period_end && (
                  <Badge tone="warning">将在期末取消</Badge>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-neutral-900">
                  ¥99
                </span>
                <span className="text-neutral-500">/月</span>
              </div>
              {cycle === "yearly" && (
                <p className="text-xs text-neutral-500 mt-1">
                  按年付费 ¥990/年(节省 ¥198)
                </p>
              )}
              {subscription.current_period_end && (
                <div className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
                  <Calendar className="w-4 h-4" />
                  {subscription.cancel_at_period_end ? "到期日:" : "下次续费日期:"}
                  {formatDate(subscription.current_period_end)}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleManageSubscription}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> 打开中...
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4" /> 管理订阅
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-lg font-semibold text-neutral-900">
          {isPro ? "切换或降级" : "升级到 Pro"}
        </h2>
        <div className="inline-flex p-1 bg-neutral-100 rounded-lg">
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

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {plans.map((p) => {
          const price = cycle === "monthly" ? p.monthly : p.yearly;
          const monthly = cycle === "monthly" ? p.monthly : Math.round(p.yearly / 12);
          const isCurrent = (p.code === "pro" && isPro) || (p.code === "free" && !isPro);

          return (
            <Card
              key={p.code}
              className={cn(
                "p-6 relative",
                p.code === "pro" && !isPro && "border-brand-300 ring-1 ring-brand-300"
              )}
            >
              {isCurrent && (
                <Badge tone="brand" className="absolute -top-3 left-6">
                  当前套餐
                </Badge>
              )}
              {!isCurrent && p.code === "pro" && (
                <Badge tone="brand" className="absolute -top-3 left-6">
                  推荐
                </Badge>
              )}
              <h3 className="font-semibold text-neutral-900">{p.name}</h3>
              <p className="text-sm text-neutral-500 mt-1">{p.desc}</p>
              <div className="mt-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">¥{monthly}</span>
                  {price > 0 && <span className="text-neutral-500 text-sm">/月</span>}
                </div>
                {cycle === "yearly" && price > 0 && (
                  <p className="text-xs text-neutral-500 mt-1">
                    按年付费 ¥{price}
                  </p>
                )}
              </div>
              <ul className="mt-5 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-neutral-700">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {isCurrent ? (
                  <Button variant="outline" className="w-full" disabled>
                    当前套餐
                  </Button>
                ) : p.code === "free" ? (
                  <Button variant="outline" className="w-full" disabled>
                    降级请联系客服
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={handleUpgrade}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> 跳转中...
                      </>
                    ) : (
                      <>
                        升级到 Pro <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-5 h-5 text-neutral-600" />
          <h3 className="font-semibold text-neutral-900">关于订阅</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-neutral-500">支付方式</div>
            <div className="font-medium text-neutral-900 mt-1">信用卡 / 支付宝(通过 Stripe)</div>
          </div>
          <div>
            <div className="text-neutral-500">取消政策</div>
            <div className="font-medium text-neutral-900 mt-1">随时取消,继续使用至期末</div>
          </div>
          <div>
            <div className="text-neutral-500">技术支持</div>
            <div className="font-medium text-neutral-900 mt-1">support@launchkit.com</div>
          </div>
        </div>
      </Card>

      {loading && (
        <div className="mt-4 text-center text-xs text-neutral-400">
          <Loader2 className="w-3 h-3 inline animate-spin mr-1" /> 加载中...
        </div>
      )}
    </>
  );
}

export default function BillingPage() {
  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <Suspense fallback={<div className="text-sm text-neutral-500">加载中...</div>}>
        <BillingContent />
      </Suspense>
    </div>
  );
}
