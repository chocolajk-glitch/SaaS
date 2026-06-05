"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  Copy,
  RefreshCw,
  Check,
  Loader2,
  Wand2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea, Select, Label } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Channel = "官网" | "朋友圈" | "小红书" | "抖音" | "邮件" | "公众号";
type Tone = "专业" | "活泼" | "幽默" | "真诚" | "紧迫";

const channels: Channel[] = ["官网", "朋友圈", "小红书", "抖音", "邮件", "公众号"];
const tones: Tone[] = ["专业", "活泼", "幽默", "真诚", "紧迫"];

interface GenerationResult {
  id?: string;
  headline: string;
  subheadline: string;
  cta: string;
  shortCopies: string[];
  longCopy: string;
}

export default function DashboardPage() {
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [audience, setAudience] = useState("");
  const [points, setPoints] = useState<string[]>(["", "", ""]);
  const [channel, setChannel] = useState<Channel>("小红书");
  const [tone, setTone] = useState<Tone>("活泼");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [userPlan, setUserPlan] = useState<string>("free");
  const [quotaRemaining, setQuotaRemaining] = useState<number | "unlimited">(3);

  const fetchQuota = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .eq("id", user.id)
        .single();
      const plan = profile?.plan || "free";
      setUserPlan(plan);

      if (plan === "pro" || plan === "team") {
        setQuotaRemaining("unlimited");
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { count } = await supabase
        .from("generations")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", today.toISOString());
      setQuotaRemaining(Math.max(0, 3 - (count || 0)));
    } catch (err) {
      console.error("fetchQuota error:", err);
    }
  };

  useEffect(() => {
    fetchQuota();
  }, []);

  const updatePoint = (i: number, v: string) => {
    setPoints((prev) => prev.map((p, idx) => (idx === i ? v : p)));
  };

  const handleGenerate = async () => {
    if (!productName || !productDesc) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          productDesc,
          audience,
          points,
          channel,
          tone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "生成失败,请稍后重试");
        setLoading(false);
        return;
      }

      setResult(data.result);
      fetchQuota();
    } catch (err) {
      setError(err instanceof Error ? err.message : "网络错误");
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const canGenerate = productName.trim() && productDesc.trim();
  const isPro = userPlan === "pro" || userPlan === "team";
  const noQuotaLeft = !isPro && quotaRemaining === 0;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <Wand2 className="w-6 h-6 text-brand-600" />
            AI 文案工作台
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            填入产品信息,3 秒拿到 5 版可发布的高质量文案。
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isPro ? (
            <Badge tone="brand">PRO · 无限生成</Badge>
          ) : (
            <Badge tone={noQuotaLeft ? "danger" : "neutral"}>
              {noQuotaLeft ? "今日已用完" : `今日剩余 ${quotaRemaining} 次`}
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
          <div className="text-red-500 mt-0.5">⚠️</div>
          <div className="flex-1">
            <div className="text-sm font-medium text-red-900">生成失败</div>
            <div className="text-sm text-red-700 mt-1">{error}</div>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 h-fit lg:sticky lg:top-6">
          <h2 className="font-semibold text-neutral-900 mb-1">产品信息</h2>
          <p className="text-xs text-neutral-500 mb-5">越具体,产出越精准</p>

          <div className="space-y-4">
            <div>
              <Label htmlFor="productName">
                产品名 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="productName"
                placeholder="例如:NotebookLM 笔记助手"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="productDesc">
                一句话介绍 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="productDesc"
                placeholder="例如:一键把 PDF 和视频转成可对话的 AI 笔记"
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="audience">目标用户</Label>
              <Input
                id="audience"
                placeholder="例如:研究生、自学者"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </div>

            <div>
              <Label>3 个核心卖点</Label>
              <div className="space-y-2">
                {points.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <Input
                      placeholder={`卖点 ${i + 1},例如:3 秒生成`}
                      value={p}
                      onChange={(e) => updatePoint(i, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="channel">投放渠道</Label>
                <Select id="channel" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
                  {channels.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tone">语气风格</Label>
                <Select id="tone" value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
                  {tones.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              disabled={!canGenerate || loading || noQuotaLeft}
              onClick={handleGenerate}
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> AI 正在创作...</>
              ) : noQuotaLeft ? (
                <>已用完,升级 Pro</>
              ) : (
                <><Sparkles className="w-4 h-4" /> 生成文案</>
              )}
            </Button>

            {noQuotaLeft && (
              <Link href="/billing" className="block">
                <Button variant="outline" className="w-full" size="sm">
                  升级到 Pro 解锁无限
                </Button>
              </Link>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          {loading && (
            <Card className="p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-brand-100 mx-auto flex items-center justify-center mb-4">
                <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
              </div>
              <h3 className="font-semibold text-neutral-900">AI 正在为你创作...</h3>
              <p className="mt-1 text-sm text-neutral-500">通常需要 2-5 秒</p>
            </Card>
          )}

          {!loading && !result && !error && (
            <Card className="p-12 text-center border-dashed">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-50 mx-auto flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-brand-600" />
              </div>
              <h3 className="font-semibold text-neutral-900">等待你的创作灵感</h3>
              <p className="mt-1 text-sm text-neutral-500 max-w-sm mx-auto">
                填写左侧产品信息,点击"生成文案"开始
              </p>
            </Card>
          )}

          {result && !loading && (
            <>
              <ResultBlock
                id="headline"
                label="主标题"
                content={result.headline}
                onCopy={copy}
                copied={copiedId === "headline"}
              />
              <ResultBlock
                id="subheadline"
                label="副标题"
                content={result.subheadline}
                onCopy={copy}
                copied={copiedId === "subheadline"}
              />
              <ResultBlock
                id="cta"
                label="CTA"
                content={result.cta}
                onCopy={copy}
                copied={copiedId === "cta"}
              />
              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-neutral-900">3 版短文案</h3>
                  <Badge tone="brand">适合社交媒体</Badge>
                </div>
                <div className="space-y-3">
                  {result.shortCopies.map((c, i) => (
                    <div
                      key={i}
                      className="group p-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors flex items-start justify-between gap-3"
                    >
                      <p className="text-sm text-neutral-700 leading-relaxed">{c}</p>
                      <button
                        onClick={() => copy(c, `short-${i}`)}
                        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {copiedId === `short-${i}` ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-neutral-400 hover:text-neutral-700" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
              <ResultBlock
                id="long"
                label="长文案"
                content={result.longCopy}
                onCopy={copy}
                copied={copiedId === "long"}
                multiline
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  <RefreshCw className="w-4 h-4" /> 重新生成
                </Button>
              </div>
              <p className="text-xs text-center text-neutral-500">
                ✅ 已自动保存到历史记录
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultBlock({
  id,
  label,
  content,
  onCopy,
  copied,
  multiline,
}: {
  id: string;
  label: string;
  content: string;
  onCopy: (text: string, id: string) => void;
  copied: boolean;
  multiline?: boolean;
}) {
  return (
    <Card className="p-5 group">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-neutral-900">{label}</h3>
        <button
          onClick={() => onCopy(content, id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {copied ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
              <Check className="w-3 h-3" /> 已复制
            </span>
          ) : (
            <Copy className="w-4 h-4 text-neutral-400 hover:text-neutral-700" />
          )}
        </button>
      </div>
      <p className={cn("text-neutral-700 leading-relaxed", multiline ? "text-sm" : "text-lg font-medium")}>
        {content}
      </p>
    </Card>
  );
}
