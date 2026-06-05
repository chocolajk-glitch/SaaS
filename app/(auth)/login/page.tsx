"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Sparkles, Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message === "Invalid login credentials" ? "邮箱或密码错误" : error.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  return (
    <div className="w-full max-w-sm">
      <div className="lg:hidden mb-8 flex items-center gap-2 font-bold text-lg">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span>LaunchKit</span>
      </div>
      <h1 className="text-3xl font-bold text-neutral-900">欢迎回来</h1>
      <p className="mt-2 text-sm text-neutral-600">登录账号继续创作</p>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
          <div className="flex items-center justify-between mb-1.5">
            <Label htmlFor="password" className="mb-0">密码</Label>
            <Link href="#" className="text-xs text-brand-600 hover:underline">忘记密码?</Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "登录中..." : <>登录 <ArrowRight className="w-4 h-4" /></>}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-neutral-600">
        还没有账号?{" "}
        <Link href="/register" className="text-brand-600 font-medium hover:underline">
          免费注册
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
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
            "5 分钟就能写出一篇<br />能发的小红书"
          </h2>
          <p className="mt-4 text-brand-100">—— 12,000+ 创作者的选择</p>
        </div>
        <div className="grid grid-cols-3 gap-6 text-sm">
          <div>
            <div className="text-3xl font-bold">12k+</div>
            <div className="text-brand-100 mt-1">活跃创作者</div>
          </div>
          <div>
            <div className="text-3xl font-bold">500k</div>
            <div className="text-brand-100 mt-1">月生成文案</div>
          </div>
          <div>
            <div className="text-3xl font-bold">4.9</div>
            <div className="text-brand-100 mt-1">用户评分</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-white">
        <Suspense fallback={<div className="text-sm text-neutral-500">加载中...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
