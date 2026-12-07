import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  Eye,
  MoreHorizontal,
  PenLine,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Article, ArticleStatus } from "@/types";
import {
  useArticles,
  useAuthors,
  useCategories,
  useLocations,
} from "@/hooks/use-api";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { formatDateHi } from "@/lib/format";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  EmptyAdmin,
  LoadingRows,
  StatusBadge,
} from "@/components/admin-ui";

export { AdminArticleEditor } from "@/components/admin-article-editor";

const statusFilters: Array<{ label: string; value: ArticleStatus | "all" }> = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Pending", value: "pending" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Published", value: "published" },
  { label: "Unpublished", value: "unpublished" },
];

const PAGE_SIZE = 10;

export function AdminArticlesList() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { permissions } = useAdminAuth();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ArticleStatus | "all">("all");
  const [category, setCategory] = useState("");
  const [locationSlug, setLocationSlug] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const articles = useArticles({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    categorySlug: category || undefined,
    locationSlug: locationSlug || undefined,
    authorId: authorId || undefined,
    publishAfter: dateFilter || undefined,
    pageSize: 100,
  });
  const categories = useCategories();
  const locations = useLocations();
  const authors = useAuthors();

  const allRows = articles.data ?? [];
  const totalPages = Math.max(1, Math.ceil(allRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = useMemo(
    () => allRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [allRows, currentPage],
  );

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const handleBulkStatus = async (nextStatus: ArticleStatus) => {
    await api.articles.bulkUpdateStatus(selected, nextStatus);
    await qc.invalidateQueries({ queryKey: ["articles"] });
    toast.success(`Updated ${selected.length} article(s) to ${nextStatus}`);
    setSelected([]);
  };

  const handleDelete = async (id: string) => {
    await api.articles.remove(id);
    await qc.invalidateQueries({ queryKey: ["articles"] });
    toast.success("Article deleted");
    setOpenMenuId(null);
  };

  const handleDuplicate = async (article: Article) => {
    const copy: Article = {
      ...structuredClone(article),
      id: `art-${Date.now()}`,
      title: `${article.title} (Copy)`,
      slug: `${article.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: "draft",
      views: 0,
    };
    await api.articles.save(copy);
    await qc.invalidateQueries({ queryKey: ["articles"] });
    toast.success("Article duplicated as draft");
    setOpenMenuId(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Content workspace"
        title="Articles"
        description="Create, review, schedule and publish Jabalpur local stories."
        actions={
          <Link to="/admin/articles/new">
            <AdminButton>
              <span className="text-lg leading-none">+</span> New article
            </AdminButton>
          </Link>
        }
      />

      {/* Filters bar */}
      <div className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <AdminInput
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or excerpt..."
            className="pl-9"
          />
        </div>
        <AdminSelect
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as ArticleStatus | "all");
            setPage(1);
          }}
        >
          {statusFilters.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {categories.data?.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={locationSlug}
          onChange={(e) => {
            setLocationSlug(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All zones / areas</option>
          {locations.data?.map((loc) => (
            <option key={loc.id} value={loc.slug}>
              {loc.name}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={authorId}
          onChange={(e) => {
            setAuthorId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All authors</option>
          {authors.data?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.displayName}
            </option>
          ))}
        </AdminSelect>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <label className="flex items-center gap-2">
          <span>Published after:</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-lg border border-border bg-card px-2 text-xs text-foreground"
          />
        </label>
        {(search || status !== "all" || category || locationSlug || authorId || dateFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setCategory("");
              setLocationSlug("");
              setAuthorId("");
              setDateFilter("");
              setPage(1);
            }}
            className="font-semibold text-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground">
          <span className="font-bold text-primary">{selected.length} selected</span>
          <AdminButton variant="secondary" className="h-8 py-1 text-xs" onClick={() => handleBulkStatus("pending")}>
            Submit for review
          </AdminButton>
          {permissions.canPublish && (
            <>
              <AdminButton className="h-8 py-1 text-xs" onClick={() => handleBulkStatus("published")}>
                Publish
              </AdminButton>
              <AdminButton variant="secondary" className="h-8 py-1 text-xs" onClick={() => handleBulkStatus("unpublished")}>
                Unpublish
              </AdminButton>
            </>
          )}
          <AdminButton variant="ghost" className="ms-auto h-8 py-1 text-xs" onClick={() => setSelected([])}>
            Clear
          </AdminButton>
        </div>
      )}

      <AdminCard className="overflow-hidden p-0">
        {articles.isLoading ? (
          <div className="p-4">
            <LoadingRows count={6} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-muted/50">
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={rows.length > 0 && rows.every((r) => selected.includes(r.id))}
                      onChange={(e) =>
                        setSelected(e.target.checked ? rows.map((row) => row.id) : [])
                      }
                      className="accent-primary"
                    />
                  </th>
                  <th className="px-3 py-3 font-semibold">Article</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Category</th>
                  <th className="px-3 py-3 font-semibold">SEO score</th>
                  <th className="px-3 py-3 font-semibold">Views</th>
                  <th className="px-3 py-3 font-semibold">Published</th>
                  <th className="w-14 px-3 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((article) => {
                  const cat = categories.data?.find((item) => item.id === article.categoryId);
                  return (
                    <tr
                      key={article.id}
                      className="border-b border-border/60 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.includes(article.id)}
                          onChange={() => toggle(article.id)}
                          className="accent-primary"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          to="/admin/articles/$id/edit"
                          params={{ id: article.id }}
                          className="flex max-w-[360px] items-center gap-3"
                        >
                          <img
                            src={article.featuredImage.url}
                            alt=""
                            className="h-11 w-16 shrink-0 rounded-md object-cover"
                          />
                          <span className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary">
                            {article.title}
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={article.status} />
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">
                        {cat?.name ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            article.seoScore >= 80
                              ? "bg-emerald-500/15 text-emerald-500"
                              : "bg-amber-500/15 text-amber-500"
                          }`}
                        >
                          {article.seoScore}/100
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">
                        {article.views.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">
                        {formatDateHi(article.publishAt)}
                      </td>
                      <td className="relative px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((cur) => (cur === article.id ? null : article.id))
                          }
                          className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {openMenuId === article.id && (
                          <div className="absolute right-4 top-12 z-30 w-40 rounded-xl border border-border bg-card p-1.5 text-left shadow-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                navigate({
                                  to: "/admin/articles/$id/edit",
                                  params: { id: article.id },
                                });
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                            >
                              <PenLine className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                navigate({ to: `/news/${article.slug}` as "/" });
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                            >
                              <Eye className="h-3.5 w-3.5" /> View live
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(article)}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                            >
                              <Copy className="h-3.5 w-3.5" /> Duplicate
                            </button>
                            {permissions.canDeleteArticles && (
                              <button
                                type="button"
                                onClick={() => handleDelete(article.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!articles.isLoading && rows.length === 0 && (
          <div className="p-6">
            <EmptyAdmin
              title="No articles found"
              description="Try changing your filters or create a new article."
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span>
            Showing {rows.length} of {allRows.length} articles (Page {currentPage} of {totalPages})
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-border px-2.5 py-1 text-foreground hover:bg-muted disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`rounded px-2.5 py-1 font-semibold ${
                  p === currentPage
                    ? "bg-primary text-white"
                    : "border border-border text-foreground hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded border border-border px-2.5 py-1 text-foreground hover:bg-muted disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </AdminCard>
    </div>
  );
}
