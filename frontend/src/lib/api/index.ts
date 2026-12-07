import type {
  AdminNotification,
  AdminUser,
  AdSlotConfig,
  Article,
  ArticleListParams,
  ArticleRevision,
  ArticleStatus,
  AuditLogEntry,
  Author,
  Category,
  FooterConfig,
  Location,
  LocationTreeNode,
  LocationType,
  MediaItem,
  Menu,
  MenuItem,
  Page,
  PaginatedResult,
  RedirectRule,
  SiteSettings,
  Tag,
} from "@/types";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.["VITE_API_URL"]) ||
  "";

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("jb-admin-token");
  } catch {
    return null;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = getStoredToken();
  const response = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (response.status === 401 && typeof window !== "undefined" && !path.startsWith("/api/auth/login")) {
    window.localStorage.removeItem("jb-admin-token");
    window.localStorage.removeItem("jb-admin-user");
  }
  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `API request failed (${response.status}): ${path}`);
  }
  return (await response.json()) as T;
}

function buildQuery(params: ArticleListParams = {}): string {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.pageSize) sp.set("pageSize", String(params.pageSize));
  if (params.status) sp.set("status", params.status);
  if (params.categorySlug) sp.set("categorySlug", params.categorySlug);
  if (params.locationSlug) sp.set("locationSlug", params.locationSlug);
  if (params.tagSlug) sp.set("tagSlug", params.tagSlug);
  if (params.authorId) sp.set("authorId", params.authorId);
  if (params.excludeId) sp.set("excludeId", params.excludeId);
  if (params.isBreaking !== undefined) sp.set("isBreaking", String(params.isBreaking));
  if (params.isFeatured !== undefined) sp.set("isFeatured", String(params.isFeatured));
  if (params.isTrending !== undefined) sp.set("isTrending", String(params.isTrending));
  if (params.publishAfter) sp.set("publishAfter", params.publishAfter);
  if (params.sort) sp.set("sort", params.sort);
  if (params.search) sp.set("search", params.search);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  auth: {
    login: (payload: { email: string; password?: string; role?: string }) =>
      apiFetch<{ user: AdminUser; token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    me: () => apiFetch<{ user: AdminUser }>("/api/auth/me"),
  },
  articles: {
    list: (params: ArticleListParams = {}) =>
      apiFetch<PaginatedResult<Article>>(`/api/articles${buildQuery(params)}`),
    getBySlug: (slug: string) =>
      apiFetch<Article | null>(`/api/articles/${encodeURIComponent(slug)}`),
    getById: (id: string) =>
      apiFetch<Article | null>(`/api/articles/id/${encodeURIComponent(id)}`),
    save: (article: Article) =>
      apiFetch<Article>("/api/articles", {
        method: "POST",
        body: JSON.stringify(article),
      }),
    bulkUpdateStatus: (ids: string[], status: ArticleStatus) =>
      apiFetch<{ updated: number }>("/api/articles/bulk-status", {
        method: "POST",
        body: JSON.stringify({ ids, status }),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/articles/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    revisions: (articleId: string) =>
      apiFetch<ArticleRevision[]>(`/api/articles/${encodeURIComponent(articleId)}/revisions`),
  },
  categories: {
    list: () => apiFetch<Category[]>("/api/categories"),
    getBySlug: (slug: string) =>
      apiFetch<Category | null>(`/api/categories/${encodeURIComponent(slug)}`),
    save: (category: Category) =>
      apiFetch<Category>("/api/categories", {
        method: "POST",
        body: JSON.stringify(category),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/categories/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  locations: {
    list: (type?: LocationType) =>
      apiFetch<Location[]>(`/api/locations${type ? `?type=${encodeURIComponent(type)}` : ""}`),
    tree: () => apiFetch<LocationTreeNode[]>("/api/locations/tree"),
    getBySlug: (slug: string) =>
      apiFetch<Location | null>(`/api/locations/${encodeURIComponent(slug)}`),
    save: (loc: Location) =>
      apiFetch<Location>("/api/locations", {
        method: "POST",
        body: JSON.stringify(loc),
      }),
    reorder: (orderedIds: string[]) =>
      apiFetch<LocationTreeNode[]>("/api/locations/reorder", {
        method: "POST",
        body: JSON.stringify({ orderedIds }),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/locations/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  tags: {
    list: () => apiFetch<Tag[]>("/api/tags"),
    getBySlug: (slug: string) =>
      apiFetch<Tag | null>(`/api/tags/${encodeURIComponent(slug)}`),
    save: (tag: Tag) =>
      apiFetch<Tag>("/api/tags", {
        method: "POST",
        body: JSON.stringify(tag),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/tags/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  authors: {
    list: () => apiFetch<Author[]>("/api/authors"),
    getById: (id: string) =>
      apiFetch<Author | null>(`/api/authors/${encodeURIComponent(id)}`),
  },
  layout: {
    get: () => apiFetch<{ headerMenu: Menu; footer: FooterConfig }>("/api/layout"),
    updateHeaderMenu: (items: MenuItem[]) =>
      apiFetch<Menu>("/api/layout/header-menu", {
        method: "PUT",
        body: JSON.stringify({ items }),
      }),
    updateFooter: (footer: FooterConfig) =>
      apiFetch<FooterConfig>("/api/layout/footer", {
        method: "PUT",
        body: JSON.stringify(footer),
      }),
  },
  settings: {
    get: () => apiFetch<SiteSettings>("/api/settings"),
    update: (settings: SiteSettings) =>
      apiFetch<SiteSettings>("/api/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      }),
  },
  pages: {
    list: () => apiFetch<Page[]>("/api/pages"),
    getBySlug: (slug: string) =>
      apiFetch<Page | null>(`/api/pages/${encodeURIComponent(slug)}`),
    getById: (id: string) =>
      apiFetch<Page | null>(`/api/pages/id/${encodeURIComponent(id)}`),
    save: (page: Page) =>
      apiFetch<Page>("/api/pages", {
        method: "POST",
        body: JSON.stringify(page),
      }),
  },
  media: {
    list: () => apiFetch<MediaItem[]>("/api/media"),
    add: (item: MediaItem) =>
      apiFetch<MediaItem>("/api/media", {
        method: "POST",
        body: JSON.stringify(item),
      }),
    update: (item: MediaItem) =>
      apiFetch<MediaItem>("/api/media", {
        method: "PUT",
        body: JSON.stringify(item),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/media/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  redirects: {
    list: () => apiFetch<RedirectRule[]>("/api/redirects"),
    save: (rule: RedirectRule) =>
      apiFetch<RedirectRule>("/api/redirects", {
        method: "POST",
        body: JSON.stringify(rule),
      }),
    importMany: (rules: RedirectRule[]) =>
      apiFetch<{ imported: number }>("/api/redirects/import", {
        method: "POST",
        body: JSON.stringify({ rules }),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/redirects/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  ads: {
    list: () => apiFetch<AdSlotConfig[]>("/api/ads"),
    save: (ad: AdSlotConfig) =>
      apiFetch<AdSlotConfig>("/api/ads", {
        method: "POST",
        body: JSON.stringify(ad),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/ads/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  users: {
    list: () => apiFetch<AdminUser[]>("/api/users"),
    save: (user: AdminUser) =>
      apiFetch<AdminUser>("/api/users", {
        method: "POST",
        body: JSON.stringify(user),
      }),
    remove: (id: string) =>
      apiFetch<{ deleted: string }>(`/api/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },
  auditLogs: {
    list: () => apiFetch<AuditLogEntry[]>("/api/audit-logs"),
    record: (entry: Omit<AuditLogEntry, "id" | "timestamp">) =>
      apiFetch<AuditLogEntry>("/api/audit-logs", {
        method: "POST",
        body: JSON.stringify(entry),
      }),
  },
  notifications: {
    list: () => apiFetch<AdminNotification[]>("/api/notifications"),
  },
};
