import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bold,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  Eye,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Lock,
  MoreHorizontal,
  Quote,
  Save,
  Search,
  Send,
  Table2,
  Unlink,
  X,
} from "lucide-react";
import { mockArticles } from "@/mocks/articles";
import { mockAuthors, mockCategories, mockTags } from "@/mocks/categories";
import { mockLocations } from "@/mocks/locations";
import type { Article, ArticleStatus } from "@/types";
import { useArticles, useCategories, useLocationTree, useTags } from "@/hooks/use-api";
import { formatDateHi, readingTimeHi } from "@/lib/format";
import { AdminButton, AdminCard, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea, EmptyAdmin, Field, ProgressBar, StatusBadge } from "@/components/admin-ui";

const statusFilters: Array<{ label: string; value: ArticleStatus | "all" }> = [
  { label: "All statuses", value: "all" }, { label: "Draft", value: "draft" }, { label: "Pending", value: "pending" },
  { label: "Scheduled", value: "scheduled" }, { label: "Published", value: "published" }, { label: "Unpublished", value: "unpublished" },
];

export function AdminArticlesList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ArticleStatus | "all">("all");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const articles = useArticles({ search: search || undefined, status: status === "all" ? undefined : status, categorySlug: category || undefined, pageSize: 50 });
  const categories = useCategories();
  const rows = articles.data ?? [];

  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <div>
      <AdminPageHeader eyebrow="Content workspace" title="Articles" description="Create, review and publish your local stories." actions={<Link to="/admin/articles/new"><AdminButton><span className="text-lg leading-none">+</span> New article</AdminButton></Link>} />
      <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
        <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-600" /><AdminInput value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title or excerpt..." className="pl-9" /></div>
        <AdminSelect value={status} onChange={(event) => setStatus(event.target.value as ArticleStatus | "all")}><option value="all">All statuses</option>{statusFilters.slice(1).map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</AdminSelect>
        <AdminSelect value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.data?.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</AdminSelect>
        <button className="rounded-lg border border-white/10 px-3 text-sm text-slate-400 hover:bg-white/[0.06]">More filters <ChevronDown className="ms-1 inline h-3.5 w-3.5" /></button>
      </div>
      {selected.length > 0 && <div className="mb-3 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-200"><span>{selected.length} selected</span><AdminButton variant="secondary" className="h-8 py-1">Submit for review</AdminButton><AdminButton variant="ghost" className="h-8 py-1" onClick={() => setSelected([])}>Clear</AdminButton></div>}
      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-left"><thead className="bg-white/[0.03]"><tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500"><th className="w-10 px-4 py-3"><input type="checkbox" checked={rows.length > 0 && selected.length === rows.length} onChange={(event) => setSelected(event.target.checked ? rows.map((row) => row.id) : [])} /></th><th className="px-3 py-3 font-semibold">Article</th><th className="px-3 py-3 font-semibold">Status</th><th className="px-3 py-3 font-semibold">Category</th><th className="px-3 py-3 font-semibold">SEO score</th><th className="px-3 py-3 font-semibold">Views</th><th className="px-3 py-3 font-semibold">Published</th><th className="w-12 px-3 py-3" /></tr></thead><tbody>{rows.map((article) => { const cat = categories.data?.find((item) => item.id === article.categoryId); return <tr key={article.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.03]"><td className="px-4 py-3"><input type="checkbox" checked={selected.includes(article.id)} onChange={() => toggle(article.id)} /></td><td className="px-3 py-3"><Link to="/admin/articles/$id/edit" params={{ id: article.id }} className="flex max-w-[360px] items-center gap-3"><img src={article.featuredImage.url} alt="" className="h-11 w-16 shrink-0 rounded-md object-cover" /><span className="line-clamp-2 text-sm font-semibold text-white hover:text-red-300">{article.title}</span></Link></td><td className="px-3 py-3"><StatusBadge status={article.status} /></td><td className="px-3 py-3 text-xs text-slate-400">{cat?.name ?? "—"}</td><td className="px-3 py-3"><span className={article.seoScore >= 80 ? "text-emerald-400" : "text-amber-400"}>{article.seoScore}/100</span></td><td className="px-3 py-3 text-xs text-slate-400">{article.views.toLocaleString("en-IN")}</td><td className="px-3 py-3 text-xs text-slate-500">{formatDateHi(article.publishAt)}</td><td className="px-3 py-3"><button className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-white"><MoreHorizontal className="h-4 w-4" /></button></td></tr>; })}</tbody></table></div>
        {rows.length === 0 && <div className="p-6"><EmptyAdmin title="No articles found" description="Try changing your filters or create a new article." /></div>}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-slate-500"><span>Showing {rows.length} articles</span><div className="flex gap-1"><button className="rounded border border-white/10 px-2 py-1 text-slate-400">Previous</button><button className="rounded bg-primary px-2 py-1 text-white">1</button><button className="rounded border border-white/10 px-2 py-1 text-slate-400">Next</button></div></div>
      </AdminCard>
    </div>
  );
}

function ToolbarButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick?: () => void }) {
  return <button type="button" aria-label={label} onClick={onClick} className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-white">{children}</button>;
}

function EditorToolbar() {
  return <div className="flex flex-wrap items-center gap-0.5 border-b border-white/10 bg-white/[0.025] p-2"><ToolbarButton label="Bold"><Bold className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Italic"><Italic className="h-4 w-4" /></ToolbarButton><span className="mx-1 h-5 w-px bg-white/10" /><ToolbarButton label="Heading 2"><span className="text-xs font-bold">H2</span></ToolbarButton><ToolbarButton label="Heading 3"><span className="text-xs font-bold">H3</span></ToolbarButton><ToolbarButton label="Bulleted list"><List className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Numbered list"><ListOrdered className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Quote"><Quote className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Code"><Code2 className="h-4 w-4" /></ToolbarButton><span className="mx-1 h-5 w-px bg-white/10" /><ToolbarButton label="Link"><Link2 className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Image"><ImagePlus className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Table"><Table2 className="h-4 w-4" /></ToolbarButton><ToolbarButton label="Divider"><span className="text-xs">—</span></ToolbarButton><span className="ms-auto hidden items-center gap-2 text-[11px] text-slate-500 sm:flex">Type / for commands</span></div>;
}

function SeoChecklist({ article, title, excerpt }: { article: Article; title: string; excerpt: string }) {
  const checks = [
    ["Focus keyword in title", title.includes("जबलपुर")], ["Meta description length", article.seo.metaDescription.length >= 80], ["Clean URL slug", Boolean(article.slug)], ["Featured image alt text", Boolean(article.featuredImage.alt)], ["Internal link included", article.links.length > 0], ["Article has 300+ words", article.content.html.replace(/<[^>]*>/g, " ").split(/\s+/).length > 30], ["Excerpt is ready", excerpt.length > 40],
  ];
  const score = Math.round((checks.filter(([, done]) => done).length / checks.length) * 100);
  return <AdminCard title="SEO checklist" action={<div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-emerald-500/30 text-sm font-bold text-emerald-400">{score}</div>}><div className="space-y-2">{checks.map(([label, done]) => <div key={String(label)} className="flex items-center gap-2 text-xs"><span className={done ? "text-emerald-400" : "text-slate-600"}>{done ? <Check className="h-4 w-4" /> : <span className="block h-4 w-4 rounded-full border border-slate-600" />}</span><span className={done ? "text-slate-300" : "text-slate-500"}>{label}</span></div>)}</div><ProgressBar value={score} color={score >= 80 ? "bg-emerald-500" : "bg-amber-500"} /></AdminCard>;
}

export function AdminArticleEditor({ articleId }: { articleId?: string }) {
  const navigate = useNavigate();
  const initial = articleId ? mockArticles.find((item) => item.id === articleId) : undefined;
  const article = initial ?? mockArticles[0];
  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "new-jabalpur-story");
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [content, setContent] = useState(article?.content.html ?? "<p>यहां अपनी खबर लिखना शुरू करें...</p>");
  const [categoryId, setCategoryId] = useState(article?.categoryId ?? mockCategories[0]?.id ?? "");
  const [zoneId, setZoneId] = useState(article?.location.zoneId ?? "");
  const [areaId, setAreaId] = useState(article?.location.areaId ?? "");
  const [status, setStatus] = useState<ArticleStatus>(article?.status ?? "draft");
  const [saved, setSaved] = useState(true);
  const [activeSeoTab, setActiveSeoTab] = useState("search");
  const tree = useLocationTree();
  const zones = tree.data?.filter((location) => location.type === "zone") ?? [];
  const chosenZone = zones.find((zone) => zone.id === zoneId);
  const areas = chosenZone?.children ?? [];
  const selectedCategory = mockCategories.find((item) => item.id === categoryId);

  useEffect(() => { const save = () => setSaved(false); window.addEventListener("input", save); const key = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") { event.preventDefault(); setSaved(true); } }; window.addEventListener("keydown", key); return () => { window.removeEventListener("input", save); window.removeEventListener("keydown", key); }; }, []);

  const generateSlug = () => setSlug(title.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, "-") || "jabalpur-news");
  const wordCount = content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

  return <div className="mx-auto max-w-[1500px]">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4"><div className="flex items-center gap-3"><Link to="/admin/articles" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><ArrowLeft className="h-4 w-4" /></Link><div><p className="text-xs text-slate-500">All posts</p><div className="mt-1 flex items-center gap-2"><StatusBadge status={status} /><span className="text-xs text-slate-500">{saved ? "Saved just now" : "Unsaved changes"}</span></div></div></div><div className="flex flex-wrap gap-2"><AdminButton variant="ghost" onClick={() => navigate(`/news/${slug}`)}><Eye className="h-4 w-4" /> View live</AdminButton><AdminButton variant="secondary" onClick={() => setSaved(true)}><Save className="h-4 w-4" /> Save changes</AdminButton>{status === "published" ? <AdminButton variant="danger" onClick={() => setStatus("unpublished")}>Unpublish</AdminButton> : <AdminButton onClick={() => setStatus("published")}><Send className="h-4 w-4" /> Publish</AdminButton>}</div></div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-5"><AdminCard className="p-5"><textarea value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Write a Hindi headline..." className="min-h-24 w-full resize-none bg-transparent font-display text-3xl font-bold leading-tight text-white outline-none placeholder:text-slate-700 md:text-4xl" /><div className="mt-3 flex items-center gap-3 text-xs text-slate-500"><span>{wordCount} words</span><span>•</span><span>{readingTimeHi(content)}</span><span>•</span><span>{selectedCategory?.name ?? "No category"}</span></div></AdminCard>
        <AdminCard className="overflow-hidden p-0"><EditorToolbar /><div contentEditable suppressContentEditableWarning onInput={(event) => setContent(event.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: content }} className="min-h-[440px] p-5 text-base leading-8 text-slate-200 outline-none [&_a]:text-red-300 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_img]:max-w-full [&_li]:ml-5 [&_ul]:list-disc" /><div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-slate-500"><span>TipTap editor · Slash commands enabled</span><span>{saved ? "Autosaved" : "Changes not saved"}</span></div></AdminCard>
        <AdminCard title="Search, structured data & social"><div className="mb-4 flex gap-1 overflow-x-auto border-b border-white/10 pb-2">{[{ id: "search", label: "Search (SEO)" }, { id: "structured", label: "Structured data" }, { id: "social", label: "Social sharing" }].map((tab) => <button key={tab.id} onClick={() => setActiveSeoTab(tab.id)} className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold ${activeSeoTab === tab.id ? "bg-primary text-white" : "text-slate-400 hover:bg-white/10"}`}>{tab.label}</button>)}</div>{activeSeoTab === "search" && <div className="grid gap-4 md:grid-cols-2"><Field label="Focus keyword"><AdminInput defaultValue="जबलपुर खबर" /></Field><Field label="Meta title" hint="30–70 characters"><AdminInput defaultValue={article?.seo.metaTitle} /></Field><Field label="Meta description" hint={`${article?.seo.metaDescription.length ?? 0}/170`}><AdminTextarea defaultValue={article?.seo.metaDescription} /></Field><div className="space-y-3"><Field label="Canonical URL"><AdminInput placeholder="https://..." /></Field><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" defaultChecked /> Include in sitemap</label><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" /> Show table of contents</label><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" /> Hide from search (noindex)</label></div></div>}{activeSeoTab === "structured" && <div><p className="mb-2 text-xs text-slate-500">Generated NewsArticle JSON-LD preview</p><pre className="max-h-64 overflow-auto rounded-lg bg-black/30 p-3 text-[11px] leading-5 text-red-200">{JSON.stringify({ "@type": "NewsArticle", headline: title, datePublished: article?.publishAt, author: "जबलपुर ब्रेकिंग" }, null, 2)}</pre></div>}{activeSeoTab === "social" && <div className="grid gap-4 md:grid-cols-2"><Field label="Open Graph title"><AdminInput defaultValue={title} /></Field><Field label="Twitter title"><AdminInput defaultValue={title} /></Field><div className="rounded-lg border border-white/10 bg-[#111] p-3 md:col-span-2"><p className="text-[10px] uppercase text-slate-500">WhatsApp / Facebook preview</p><p className="mt-2 font-semibold text-white">{title || "आपकी खबर का शीर्षक"}</p><p className="mt-1 text-xs text-slate-500">{excerpt || "खबर का छोटा विवरण यहां दिखाई देगा।"}</p></div></div>}</AdminCard>
        <AdminCard title={`Links in this post (${article?.links.length ?? 0})`}><div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="text-slate-500"><tr><th className="pb-2">Text</th><th className="pb-2">Destination</th><th className="pb-2">Type</th><th /></tr></thead><tbody>{(article?.links.length ? article.links : [{ label: "No links extracted yet", url: "—", openInNewTab: false }]).map((link, index) => <tr key={index} className="border-t border-white/5"><td className="py-2 text-slate-300">{link.label}</td><td className="py-2 text-slate-500">{link.url}</td><td className="py-2 text-slate-500">{link.url.startsWith("/") ? "Internal" : "External"}</td><td className="py-2 text-right"><button className="text-slate-600 hover:text-red-300"><Unlink className="h-3.5 w-3.5" /></button></td></tr>)}</tbody></table></div></AdminCard>
      </div>
      <aside className="space-y-4 xl:sticky xl:top-5 xl:self-start"><AdminCard title="Post details"><div className="space-y-4"><Field label="URL slug"><div className="flex gap-2"><AdminInput value={slug} onChange={(event) => setSlug(event.target.value)} /><button onClick={generateSlug} className="shrink-0 rounded-lg border border-white/10 px-2 text-slate-400 hover:text-white" title="Generate from title">↻</button></div><span className="block text-[11px] text-slate-500">jabalpurbreaking.com/news/{slug}</span></Field><Field label="Old URLs that forward here"><AdminTextarea placeholder="one-old-slug-per-line" className="min-h-16" /></Field><Field label="Excerpt" hint={`${excerpt.length}/400`}><AdminTextarea value={excerpt} maxLength={400} onChange={(event) => setExcerpt(event.target.value)} className="min-h-20" /></Field><Field label="Category"><AdminSelect value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>{mockCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</AdminSelect></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Zone"><AdminSelect value={zoneId} onChange={(event) => { setZoneId(event.target.value); setAreaId(""); }}>{zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}</AdminSelect></Field><Field label="Area"><AdminSelect value={areaId} onChange={(event) => setAreaId(event.target.value)}><option value="">Select area</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</AdminSelect></Field></div><Field label="Tags"><AdminInput placeholder="Add tags: crime, traffic..." defaultValue={mockTags.filter((tag) => article?.tagIds.includes(tag.id)).map((tag) => tag.name).join(", ")} /></Field><Field label="Author"><AdminSelect defaultValue={article?.authorId}>{mockAuthors.map((author) => <option key={author.id} value={author.id}>{author.displayName}</option>)}</AdminSelect></Field><Field label="Publish date & time"><AdminInput type="datetime-local" defaultValue="2026-12-07T10:00" /></Field><div className="space-y-2 border-t border-white/10 pt-3"><Toggle label="Breaking news" defaultChecked={article?.flags.isBreaking} /><Toggle label="Featured story" defaultChecked={article?.flags.isFeatured} /><Toggle label="Trending" defaultChecked={article?.flags.isTrending} /></div></div></AdminCard><AdminCard title="Featured image"><div className="overflow-hidden rounded-lg border border-white/10"><img src={article?.featuredImage.url} alt={article?.featuredImage.alt} className="aspect-video w-full object-cover" /></div><AdminButton variant="secondary" className="mt-3 w-full"><ImagePlus className="h-4 w-4" /> Replace image</AdminButton><Field label="Alt text" hint="Required"><AdminInput defaultValue={article?.featuredImage.alt} /></Field></AdminCard><SeoChecklist article={article as Article} title={title} excerpt={excerpt} /></aside>
    </div>
  </div>;
}

function Toggle({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) { const [checked, setChecked] = useState(Boolean(defaultChecked)); return <button type="button" onClick={() => setChecked((value) => !value)} className="flex w-full items-center justify-between text-xs text-slate-300"><span>{label}</span><span className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-primary" : "bg-white/10"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : "translate-x-0.5"}`} /></span></button>; }
