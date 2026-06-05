"use client";

import { useEffect, useState } from "react";
import { Search, Copy, Trash2, RefreshCw, Eye, Calendar, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface GenerationRecord {
  id: string;
  product_name: string;
  product_desc: string;
  audience: string | null;
  channel: string;
  tone: string;
  status: "success" | "failed" | "pending";
  result: {
    headline: string;
    subheadline: string;
    cta: string;
    shortCopies: string[];
    longCopy: string;
  } | null;
  error_message: string | null;
  created_at: string;
}

const channelFilters = ["全部", "官网", "朋友圈", "小红书", "抖音", "邮件", "公众号"];

export default function HistoryPage() {
  const [records, setRecords] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState("全部");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from("generations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (fetchError) {
        setError(fetchError.message);
        return;
      }
      setRecords((data || []) as GenerationRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这条记录吗?")) return;
    const supabase = createClient();
    await supabase.from("generations").delete().eq("id", id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const filtered = records.filter((g) => {
    const matchQuery =
      !query ||
      g.product_name.toLowerCase().includes(query.toLowerCase()) ||
      (g.product_desc || "").toLowerCase().includes(query.toLowerCase());
    const matchChannel = channel === "全部" || g.channel === channel;
    return matchQuery && matchChannel;
  });

  const successCount = records.filter((r) => r.status === "success").length;
  const successRate =
    records.length > 0 ? ((successCount / records.length) * 100).toFixed(1) : "0";

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900">历史记录</h1>
        <p className="mt-1 text-sm text-neutral-600">
          所有生成过的文案都在这里,支持搜索、筛选、复用。共 {records.length} 条,成功率 {successRate}%
        </p>
      </div>

      <Card className="p-4 mb-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              placeholder="搜索产品名或描述..."
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {channelFilters.map((c) => (
              <button
                key={c}
                onClick={() => setChannel(c)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                  channel === c
                    ? "bg-brand-600 text-white"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          加载失败: {error}
        </div>
      )}

      {loading ? (
        <Card className="p-16 text-center">
          <Loader2 className="w-8 h-8 text-brand-500 mx-auto animate-spin" />
          <p className="mt-4 text-sm text-neutral-500">加载中...</p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-neutral-100 mx-auto flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="font-semibold text-neutral-900">
            {records.length === 0 ? "还没有生成记录" : "没有匹配的记录"}
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            {records.length === 0
              ? "去工作台生成第一条文案,记录会自动出现在这里"
              : "试试调整筛选条件"}
          </p>
          {records.length === 0 && (
            <a href="/dashboard" className="inline-block mt-4">
              <Button>
                <SparklesIcon /> 去生成第一条
              </Button>
            </a>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((g) => {
            const expanded = expandedId === g.id;
            return (
              <Card key={g.id} className="overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge
                          tone={
                            g.status === "success"
                              ? "success"
                              : g.status === "failed"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {g.status === "success"
                            ? "成功"
                            : g.status === "failed"
                            ? "失败"
                            : "生成中"}
                        </Badge>
                        <Badge tone="brand">{g.channel}</Badge>
                        <Badge tone="neutral">{g.tone}</Badge>
                        <span className="text-xs text-neutral-500">
                          {formatDateTime(g.created_at)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-neutral-900 truncate">
                        {g.product_name}
                      </h3>
                      <p className="text-sm text-neutral-500 mt-0.5 line-clamp-1">
                        {g.product_desc}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {g.status === "success" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedId(expanded ? null : g.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(g.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
                {expanded && g.status === "success" && g.result && (
                  <div className="border-t border-neutral-200 bg-neutral-50 p-5 space-y-4">
                    <div>
                      <div className="text-xs font-medium text-neutral-500 mb-1">主标题</div>
                      <p className="text-base font-medium text-neutral-900">
                        {g.result.headline}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-neutral-500 mb-1">副标题</div>
                      <p className="text-sm text-neutral-700">{g.result.subheadline}</p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-neutral-500 mb-2">
                        3 版短文案
                      </div>
                      <div className="space-y-2">
                        {g.result.shortCopies.map((c, i) => (
                          <div
                            key={i}
                            className="text-sm text-neutral-700 bg-white px-3 py-2 rounded-lg border border-neutral-200"
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-neutral-500 mb-1">长文案</div>
                      <p className="text-sm text-neutral-700 leading-relaxed">
                        {g.result.longCopy}
                      </p>
                    </div>
                  </div>
                )}
                {expanded && g.status === "failed" && (
                  <div className="border-t border-neutral-200 bg-red-50 p-5">
                    <p className="text-sm text-red-700">
                      ⚠️ {g.error_message || "生成失败,请重试"}
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
    </svg>
  );
}
