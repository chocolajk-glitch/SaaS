/**
 * app/(admin)/admin/page.tsx
 * ----------------------------------------
 * 后台管理主页 - 3 个 Tab:用户列表 / 生成记录 / 订阅状态
 * 服务端用 admin client 拉所有数据,客户端组件切换 tab
 * 仅 role=admin 可访问(middleware 已做)
 * ----------------------------------------
 */

import { Tabs } from "@/components/ui/Tabs";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatDateTime } from "@/lib/utils";

interface Profile {
  id: string;
  email: string;
  name: string | null;
  user_role: string;
  plan: string;
  created_at: string;
}

interface Generation {
  id: string;
  user_id: string;
  product_name: string;
  channel: string;
  status: string;
  created_at: string;
}

interface Subscription {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
}

function emailFor(
  userId: string,
  profiles: Pick<Profile, "id" | "email">[]
): string {
  return profiles.find((p) => p.id === userId)?.email || "(已删除)";
}

export default async function AdminPage() {
  const admin = createAdminClient();

  const [{ data: profiles }, { data: generations }, { data: subscriptions }] =
    await Promise.all([
      (admin as any)
        .from("profiles")
        .select("id, email, name, user_role, plan, created_at")
        .order("created_at", { ascending: false }),
      (admin as any)
        .from("generations")
        .select("id, user_id, product_name, channel, status, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      (admin as any)
        .from("subscriptions")
        .select("id, user_id, plan, status, current_period_end, cancel_at_period_end, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

  const profileList: Profile[] = profiles || [];
  const generationList: Generation[] = generations || [];
  const subscriptionList: Subscription[] = subscriptions || [];

  const tabs = [
    {
      key: "users",
      label: "用户列表",
      badge: <Badge tone="neutral">{profileList.length}</Badge>,
      content: (
        <Card>
          <DataTable
            columns={[
              { key: "email", label: "邮箱" },
              {
                key: "plan",
                label: "套餐",
                render: (u: Profile) => (
                  <Badge tone={u.plan === "pro" ? "brand" : u.plan === "team" ? "success" : "neutral"}>
                    {u.plan.toUpperCase()}
                  </Badge>
                ),
              },
              {
                key: "user_role",
                label: "角色",
                render: (u: Profile) =>
                  u.user_role === "admin" ? (
                    <Badge tone="warning">ADMIN</Badge>
                  ) : (
                    <span className="text-sm text-neutral-500">用户</span>
                  ),
              },
              {
                key: "created_at",
                label: "创建时间",
                render: (u: Profile) => (
                  <span className="text-sm text-neutral-600">{formatDate(u.created_at)}</span>
                ),
              },
            ]}
            data={profileList}
            empty="还没有用户"
          />
        </Card>
      ),
    },
    {
      key: "generations",
      label: "生成记录",
      badge: <Badge tone="neutral">{generationList.length}</Badge>,
      content: (
        <Card>
          <DataTable
            columns={[
              {
                key: "user",
                label: "用户",
                render: (g: Generation) => (
                  <span className="text-sm text-neutral-700">
                    {emailFor(g.user_id, profileList)}
                  </span>
                ),
              },
              {
                key: "product",
                label: "产品名",
                render: (g: Generation) => (
                  <span className="text-sm font-medium text-neutral-900">
                    {g.product_name}
                  </span>
                ),
              },
              {
                key: "channel",
                label: "渠道",
                render: (g: Generation) => <Badge tone="brand">{g.channel}</Badge>,
              },
              {
                key: "status",
                label: "状态",
                render: (g: Generation) => (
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
                ),
              },
              {
                key: "created_at",
                label: "创建时间",
                render: (g: Generation) => (
                  <span className="text-sm text-neutral-500 whitespace-nowrap">
                    {formatDateTime(g.created_at)}
                  </span>
                ),
              },
            ]}
            data={generationList}
            empty="还没有生成记录"
          />
        </Card>
      ),
    },
    {
      key: "subscriptions",
      label: "订阅状态",
      badge: <Badge tone="neutral">{subscriptionList.length}</Badge>,
      content: (
        <Card>
          <DataTable
            columns={[
              {
                key: "user",
                label: "用户",
                render: (s: Subscription) => (
                  <span className="text-sm text-neutral-700">
                    {emailFor(s.user_id, profileList)}
                  </span>
                ),
              },
              {
                key: "plan",
                label: "套餐",
                render: (s: Subscription) => (
                  <Badge
                    tone={
                      s.plan === "pro"
                        ? "brand"
                        : s.plan === "team"
                        ? "success"
                        : "neutral"
                    }
                  >
                    {s.plan.toUpperCase()}
                  </Badge>
                ),
              },
              {
                key: "status",
                label: "支付状态",
                render: (s: Subscription) => (
                  <Badge
                    tone={
                      s.status === "active" || s.status === "trialing"
                        ? "success"
                        : s.status === "canceled"
                        ? "warning"
                        : s.status === "past_due" || s.status === "unpaid"
                        ? "danger"
                        : "neutral"
                    }
                  >
                    {s.status === "active"
                      ? "已支付"
                      : s.status === "trialing"
                      ? "试用中"
                      : s.status === "canceled"
                      ? "已取消"
                      : s.status === "past_due"
                      ? "逾期"
                      : s.status === "unpaid"
                      ? "未付"
                      : s.status}
                  </Badge>
                ),
              },
              {
                key: "next_billing",
                label: "下次续费",
                render: (s: Subscription) =>
                  s.current_period_end ? (
                    <span className="text-sm text-neutral-500">
                      {formatDate(s.current_period_end)}
                      {s.cancel_at_period_end && (
                        <span className="ml-2 text-xs text-amber-600">(期末取消)</span>
                      )}
                    </span>
                  ) : (
                    <span className="text-sm text-neutral-400">—</span>
                  ),
              },
              {
                key: "created_at",
                label: "创建时间",
                render: (s: Subscription) => (
                  <span className="text-sm text-neutral-500">
                    {formatDate(s.created_at)}
                  </span>
                ),
              },
            ]}
            data={subscriptionList}
            empty="还没有订阅"
          />
        </Card>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900">管理后台</h1>
        <p className="mt-1 text-sm text-neutral-600">
          查看用户、生成记录、订阅状态
        </p>
      </div>
      <Tabs tabs={tabs} />
    </div>
  );
}

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  empty: string;
}

function DataTable<T>({ columns, data, empty }: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="p-16 text-center">
        <p className="text-sm text-neutral-500">{empty}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="text-left text-sm text-neutral-500 border-b border-neutral-200">
            {columns.map((c) => (
              <th key={c.key} className="px-5 py-3 font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={i}
              className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50"
            >
              {columns.map((c) => (
                <td key={c.key} className="px-5 py-3">
                  {c.render
                    ? c.render(row)
                    : (
                      <span className="text-sm text-neutral-700">
                        {(row as any)[c.key] as React.ReactNode}
                      </span>
                    )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
