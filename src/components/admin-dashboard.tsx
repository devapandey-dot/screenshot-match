import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, Clock3, Eye, FilePlus2, FileText, MoreHorizontal, PenLine, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useArticles, useCategories } from "@/hooks/use-api";
import { AdminButton, AdminCard, AdminPageHeader, ProgressBar, StatusBadge } from "@/components/admin-ui";
import { timeAgoHi } from "@/lib/format";

const viewsData = [
  { day: "सोम", views: 1840 }, { day: "मंगल", views: 2410 }, { day: "बुध", views: 2180 },
  { day: "गुरु", views: 3050 }, { day: "शुक्र", views: 2890 }, { day: "शनि", views: 3640 }, { day: "रवि", views: 4210 },
];

const areaData = [
  { name: "पश्चिम", news: 18 }, { name: "उत्तर", news: 14 }, { name: "पूर्व", news: 11 },
  { name: "कैंट", news: 9 }, { name: "दक्षिण", news: 16 },
];

function StatCard({ label, value, change, icon: Icon, accent }: { label: string; value: string; change: string; icon: typeof Eye; accent: string }) {
  return (
    <AdminCard className="relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 ${accent}`} />
      <div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-white">{value}</p><p className="mt-1 flex items-center gap-1 text-xs text-emerald-400"><TrendingUp className="h-3 w-3" /> {change}</p></div><div className={`rounded-lg p-2.5 ${accent}/15 text-white`}><Icon className="h-5 w-5" /></div></div>
    </AdminCard>
  );
}

export function AdminDashboard() {
  const articles = useArticles({ pageSize: 40 });
  const categories = useCategories();
  const all = articles.data ?? [];
  const pending = all.filter((article) => article.status === "pending");
  const drafts = all.filter((article) => article.status === "draft");
  const published = all.filter((article) => article.status === "published");
  const topArticles = [...published].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div>
      <AdminPageHeader eyebrow="Overview" title="Good morning, Aman" description="Here’s what’s happening in your newsroom today." actions={<Link to="/admin/articles/new"><AdminButton><FilePlus2 className="h-4 w-4" /> New article</AdminButton></Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's views" value="12,486" change="18.4% from yesterday" icon={Eye} accent="bg-red-500" />
        <StatCard label="Published today" value={String(published.length)} change="6.2% from yesterday" icon={CheckCircle2} accent="bg-emerald-500" />
        <StatCard label="Pending review" value={String(pending.length)} change="Needs your attention" icon={Clock3} accent="bg-amber-500" />
        <StatCard label="Drafts" value={String(drafts.length)} change="Ready to finish" icon={FileText} accent="bg-blue-500" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <AdminCard title="Views overview" action={<div className="flex items-center gap-1 rounded-lg bg-white/[0.05] p-1 text-[11px]"><button className="rounded bg-primary px-2 py-1 text-white">7 days</button><button className="px-2 py-1 text-slate-500">30 days</button></div>}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={viewsData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#ffffff10" vertical={false} /><XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} /><YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: "#1c1c21", border: "1px solid #ffffff1a", borderRadius: 8, color: "#fff" }} /><Line type="monotone" dataKey="views" stroke="#f04444" strokeWidth={3} dot={{ fill: "#f04444", strokeWidth: 0, r: 3 }} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer></div>
        </AdminCard>
        <AdminCard title="News by area" action={<Link to="/admin/locations" className="text-xs font-semibold text-red-400 hover:text-red-300">View locations <ArrowUpRight className="inline h-3 w-3" /></Link>}>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={areaData} layout="vertical" margin={{ top: 4, right: 8, left: 4, bottom: 0 }}><CartesianGrid stroke="#ffffff10" horizontal={false} /><XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} /><YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={48} /><Tooltip cursor={{ fill: "#ffffff08" }} contentStyle={{ background: "#1c1c21", border: "1px solid #ffffff1a", borderRadius: 8, color: "#fff" }} /><Bar dataKey="news" fill="#d10000" radius={[0, 4, 4, 0]} barSize={14} /></BarChart></ResponsiveContainer></div>
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <AdminCard title="Top articles" action={<Link to="/admin/articles" className="text-xs font-semibold text-red-400 hover:text-red-300">View all <ArrowUpRight className="inline h-3 w-3" /></Link>}>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-500"><th className="pb-3 font-semibold">Article</th><th className="pb-3 font-semibold">Status</th><th className="pb-3 font-semibold">Views</th><th className="pb-3" /></tr></thead><tbody>{topArticles.map((article) => <tr key={article.id} className="border-b border-white/5 last:border-0"><td className="py-3"><Link to="/admin/articles/$id/edit" params={{ id: article.id }} className="flex max-w-sm items-center gap-3 text-white hover:text-red-300"><img src={article.featuredImage.url} alt="" className="h-9 w-12 rounded object-cover" /><span className="line-clamp-2 text-xs font-semibold">{article.title}</span></Link></td><td className="py-3"><StatusBadge status={article.status} /></td><td className="py-3 text-xs text-slate-400">{article.views.toLocaleString("en-IN")}</td><td className="py-3 text-right"><button className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-white"><MoreHorizontal className="h-4 w-4" /></button></td></tr>)}</tbody></table></div>
        </AdminCard>
        <AdminCard title="Needs review" action={<span className="rounded-full bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-300">{pending.length} pending</span>}>
          <div className="space-y-3">{pending.slice(0, 4).map((article) => <Link key={article.id} to="/admin/articles/$id/edit" params={{ id: article.id }} className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-white/[0.05]"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-300"><PenLine className="h-4 w-4" /></div><div className="min-w-0"><p className="line-clamp-2 text-xs font-semibold text-white">{article.title}</p><p className="mt-1 text-[10px] text-slate-500">Updated {timeAgoHi(article.publishAt)}</p></div></Link>)}{!pending.length && <p className="py-8 text-center text-sm text-slate-500">Nothing needs review right now.</p>}</div>
        </AdminCard>
      </div>

      <AdminCard className="mt-4" title="Quick actions">
        <div className="grid gap-3 sm:grid-cols-3"><Link to="/admin/articles/new" className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-white transition-colors hover:border-red-500/50 hover:bg-red-500/5"><FilePlus2 className="h-5 w-5 text-red-400" /><span><b className="block">New article</b><small className="text-xs text-slate-500">Start writing a story</small></span></Link><Link to="/admin/pages/home/edit" className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-white transition-colors hover:border-red-500/50 hover:bg-red-500/5"><PanelsTopLeft className="h-5 w-5 text-red-400" /><span><b className="block">Edit homepage</b><small className="text-xs text-slate-500">Manage content blocks</small></span></Link><Link to="/admin/users" className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-white transition-colors hover:border-red-500/50 hover:bg-red-500/5"><Users className="h-5 w-5 text-red-400" /><span><b className="block">Invite teammate</b><small className="text-xs text-slate-500">Grow your newsroom</small></span></Link></div>
      </AdminCard>
    </div>
  );
}
