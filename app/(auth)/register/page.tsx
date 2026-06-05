"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles, Mail, Lock, ArrowRight, User, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);

    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1500);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-700 text-white">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <span>LaunchKit</span>
        </Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">
            加入 12,000+ 创作者,<br />让 AI 帮你写文案
          </h2>
          <ul className="mt-8 space-y-3 text-brand-100">
            {["每日 3 次免费生成", "6 大投放渠道一键适配", "历史记录可追溯复用", "30 秒注册,无需信用卡"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-300" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-brand-200">© 2026 LaunchKit</p>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-white">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span>LaunchKit</span>
          </div>
          <h1 className="text-3xl font-bold text-neutral-900">创建账号</h1>
          <p className="mt-2 text-sm text-neutral-600">30 秒完成,立即开始创作</p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              ✅ 注册成功!正在跳转...
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="name">昵称</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <Input
                  id="name"
                  placeholder="你的昵称"
                  className="pl-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">邮箱</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password">密码</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="至少 8 位"
                  className="pl-10"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-sm text-neutral-600">
              <input type="checkbox" className="mt-1 rounded border-neutral-300" required defaultChecked />
              <span>
                我已阅读并同意{" "}
                <Link href="#" className="text-brand-600 hover:underline">服务条款</Link>
                {" "}和{" "}
                <Link href="#" className="text-brand-600 hover:underline">隐私政策</Link>
              </span>
            </label>

            <Button type="submit" className="w-full" size="lg" disabled={loading || success}>
              {loading ? "注册中..." : <>创建账号 <ArrowRight className="w-4 h-4" /></>}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-600">
            已有账号?{" "}
            <Link href="/login" className="text-brand-600 font-medium hover:underline">
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
