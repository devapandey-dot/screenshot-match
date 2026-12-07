import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Eye,
  FilePlus2,
  FileText,
  PanelsTopLeft,
  PenLine,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useArticles } from "@/hooks/use-api";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { AdminButton, AdminCard, AdminPageHeader, StatusBadge } from "@/components/admin-ui";
import { timeAgoHi } from "@/lib/format";

const viewsData7 = [
  { day: "सोम", views: 1840 },
  { day: "मंगल", views: 2410 },
  { day: "बुध", views: 2180 },
  { day: "गुरु", views: 3050 },
  { day: "शुक्र", views: 2890 },
  { day: "शनि", views: 3640 },
  { day: "रवि", views: 4210 },
];

const viewsData30 = [
  { day: "W1", views: 14200 },
  { day: "W2", views: 18900 },
  { day: "W3", views: 16400 },
  { day: "W4", views: 22850 },
];

const areaData = [
  { name: "पश्चिम", news: 18 },
  { name: "उत्तर", news: 14 },
  { name: "पूर्व", news: 11 },
  { name: "कैंट", news: 9 },
  { name: "दक्षिण", news: 16 },
];

function StatCard({
  label,
  value,
  change,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  change: string;
  icon: typeof Eye;
  accent: string;
}) {
  return (
    <AdminCard className="relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 ${accent}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-500">
            <TrendingUp className="h-3 w-3" /> {change}
          </p>
        </div>
        <div className="rounded-lg bg-primary/15 p-2.5 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </AdminCard>
  );
}

export function AdminDashboard() {
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const { user, role, permissions } = useAdminAuth();
  const articles = useArticles({ pageSize: 40 });
  const all = articles.data ?? [];
  const pending = all.filter((article) => article.status === "pending");
  const drafts = all.filter((article) => article.status === "draft");
  const published = all.filter((article) => article.status === "published");
  const topArticles = [...published].sort((a, b) => b.views - a.views).slice(0, 5);

  const chartData = range === "7d" ? viewsData7 : viewsData30;
  const roleEyebrow =
    role === "admin"
      ? "Admin Overview"
      : role === "editor"
        ? "Editor Desk"
        : "Reporter Workspace";

  return (
    <div>
      <AdminPageHeader
        eyebrow={roleEyebrow}
        title={`Good morning, ${user.name.split(" ")[0]}`}
        description={
          role === "reporter"
            ? "Track your submitted stories, drafts, and local Jabalpur assignments."
            : "Here’s what’s happening in your Jabalpur Breaking newsroom today."
        }
        actions={
          <Link to="/admin/articles/new">
            <AdminButton>
              <FilePlus2 className="h-4 w-4" /> New article
            </AdminButton>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's views"
          value="12,486"
          change="18.4% from yesterday"
          icon={Eye}
          accent="bg-red-500"
        />
        <StatCard
          label="Published today"
          value={String(published.length)}
          change="6.2% from yesterday"
          icon={CheckCircle2}
          accent="bg-emerald-500"
        />
        <StatCard
          label="Pending review"
          value={String(pending.length)}
          change="Needs editorial review"
          icon={Clock3}
          accent="bg-amber-500"
        />
        <StatCard
          label="Drafts"
          value={String(drafts.length)}
          change="Ready to finish"
          icon={FileText}
          accent="bg-blue-500"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <AdminCard
          title="Views overview"
          action={
            <div className="flex items-center gap-1 rounded-lg bg-muted p-1 text-[11px]">
              <button
                type="button"
                onClick={() => setRange("7d")}
                className={`rounded px-2.5 py-1 font-semibold ${
                  range === "7d" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                7 days
              </button>
              <button
                type="button"
                onClick={() => setRange("30d")}
                className={`rounded px-2.5 py-1 font-semibold ${
                  range === "30d" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                30 days
              </button>
            </div>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
                <XAxis dataKey="day" stroke="#888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--foreground)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="#dc2626"
                  strokeWidth={3}
                  dot={{ fill: "#dc2626", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard
          title="News by area"
          action={
            <Link to="/admin/locations" className="text-xs font-semibold text-primary hover:underline">
              View locations <ArrowUpRight className="inline h-3 w-3" />
            </Link>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData} layout="vertical" margin={{ top: 4, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.08} horizontal={false} />
                <XAxis type="number" stroke="#888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#888"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip
                  cursor={{ fill: "rgba(220,38,38,0.08)" }}
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--foreground)",
                  }}
                />
                <Bar dataKey="news" fill="#dc2626" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <AdminCard
          title="Top articles"
          action={
            <Link to="/admin/articles" className="text-xs font-semibold text-primary hover:underline">
              View all <ArrowUpRight className="inline h-3 w-3" />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 font-semibold">Article</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Views</th>
                  <th className="pb-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {topArticles.map((article) => (
                  <tr key={article.id} className="border-b border-border/60 last:border-0">
                    <td className="py-3">
                      <Link
                        to="/admin/articles/$id/edit"
                        params={{ id: article.id }}
                        className="flex max-w-sm items-center gap-3 text-foreground hover:text-primary"
                      >
                        <img
                          src={article.featuredImage.url}
                          alt=""
                          className="h-9 w-12 rounded object-cover"
                        />
                        <span className="line-clamp-2 text-xs font-semibold">{article.title}</span>
                      </Link>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={article.status} />
                    </td>
                    <td className="py-3 text-xs text-muted-foreground">
                      {article.views.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to="/admin/articles/$id/edit"
                        params={{ id: article.id }}
                        className="rounded-md px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <AdminCard
          title="Needs review"
          action={
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-500">
              {pending.length} pending
            </span>
          }
        >
          <div className="space-y-3">
            {pending.slice(0, 4).map((article) => (
              <Link
                key={article.id}
                to="/admin/articles/$id/edit"
                params={{ id: article.id }}
                className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
                  <PenLine className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-semibold text-foreground">{article.title}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Updated {timeAgoHi(article.publishAt)}
                  </p>
                </div>
              </Link>
            ))}
            {!pending.length && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nothing needs review right now.
              </p>
            )}
          </div>
        </AdminCard>
      </div>

      <AdminCard className="mt-4" title="Quick actions">
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            to="/admin/articles/new"
            className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
          >
            <FilePlus2 className="h-5 w-5 text-primary" />
            <span>
              <b className="block">New article</b>
              <small className="text-xs text-muted-foreground">Start writing a Hindi story</small>
            </span>
          </Link>
          {permissions.canManageLayout && (
            <Link
              to="/admin/pages/$id/edit"
              params={{ id: "home" }}
              className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <PanelsTopLeft className="h-5 w-5 text-primary" />
              <span>
                <b className="block">Edit homepage</b>
                <small className="text-xs text-muted-foreground">Manage content blocks</small>
              </span>
            </Link>
          )}
          {permissions.canManageUsers && (
            <Link
              to="/admin/users"
              className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-sm text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <Users className="h-5 w-5 text-primary" />
              <span>
                <b className="block">Invite teammate</b>
                <small className="text-xs text-muted-foreground">Grow your newsroom</small>
              </span>
            </Link>
          )}
        </div>
      </AdminCard>
    </div>
  );
}
