import { useQuery, useInfiniteQuery, type UseQueryResult } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  Article,
  ArticleListParams,
  Author,
  Category,
  Location,
  LocationTreeNode,
  Menu,
  FooterConfig,
  Page,
  SiteSettings,
  Tag,
} from "@/types";

export interface LayoutData {
  headerMenu: Menu;
  footer: FooterConfig;
}

export const queryKeys = {
  layout: ["layout"] as const,
  settings: ["settings"] as const,
  categories: ["categories"] as const,
  locations: ["locations"] as const,
  locationTree: ["location-tree"] as const,
  tags: ["tags"] as const,
  authors: ["authors"] as const,
  articles: (params: ArticleListParams) => ["articles", params] as const,
  article: (slug: string) => ["article", slug] as const,
  pages: ["pages"] as const,
  media: ["media"] as const,
  redirects: ["redirects"] as const,
  ads: ["ads"] as const,
  adminUsers: ["admin-users"] as const,
  auditLogs: ["audit-logs"] as const,
  notifications: ["notifications"] as const,
};

export function useLayout(): UseQueryResult<LayoutData> {
  return useQuery({ queryKey: queryKeys.layout, queryFn: api.layout.get });
}

export function useSettings(): UseQueryResult<SiteSettings> {
  return useQuery({ queryKey: queryKeys.settings, queryFn: api.settings.get });
}

export function useCategories(): UseQueryResult<Category[]> {
  return useQuery({ queryKey: queryKeys.categories, queryFn: api.categories.list });
}

export function useLocations(type?: Location["type"]): UseQueryResult<Location[]> {
  return useQuery({ queryKey: queryKeys.locations, queryFn: () => api.locations.list(type) });
}

export function useLocationTree(): UseQueryResult<LocationTreeNode[]> {
  return useQuery({ queryKey: queryKeys.locationTree, queryFn: api.locations.tree });
}

export function useTags(): UseQueryResult<Tag[]> {
  return useQuery({ queryKey: queryKeys.tags, queryFn: api.tags.list });
}

export function useAuthor(id: string): UseQueryResult<Author | null> {
  return useQuery({ queryKey: [...queryKeys.authors, id], queryFn: () => api.authors.getById(id) });
}

export function useArticles(params: ArticleListParams): UseQueryResult<Article[]> {
  return useQuery({
    queryKey: queryKeys.articles(params),
    queryFn: async () => {
      const result = await api.articles.list(params);
      return result.items;
    },
  });
}

export function useArticlesInfinite(params: Omit<ArticleListParams, "page">) {
  return useInfiniteQuery({
    queryKey: queryKeys.articles({ ...params, page: 0 }),
    queryFn: async ({ pageParam }) => {
      const result = await api.articles.list({ ...params, page: pageParam });
      return result;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      return nextPage * lastPage.pageSize <= lastPage.total ? nextPage : undefined;
    },
  });
}

export function useArticle(slug: string): UseQueryResult<Article | null> {
  return useQuery({
    queryKey: queryKeys.article(slug),
    queryFn: () => api.articles.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function usePages(): UseQueryResult<Page[]> {
  return useQuery({ queryKey: queryKeys.pages, queryFn: api.pages.list });
}

export function usePage(slug: string): UseQueryResult<Page | null> {
  return useQuery({
    queryKey: [...queryKeys.pages, slug],
    queryFn: () => api.pages.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useAuthors() {
  return useQuery({ queryKey: queryKeys.authors, queryFn: api.authors.list });
}

export function useMedia() {
  return useQuery({ queryKey: queryKeys.media, queryFn: api.media.list });
}

export function useRedirects() {
  return useQuery({ queryKey: queryKeys.redirects, queryFn: api.redirects.list });
}

export function useAds() {
  return useQuery({ queryKey: queryKeys.ads, queryFn: api.ads.list });
}

export function useAdminUsers() {
  return useQuery({ queryKey: queryKeys.adminUsers, queryFn: api.users.list });
}

export function useAuditLogs() {
  return useQuery({ queryKey: queryKeys.auditLogs, queryFn: api.auditLogs.list });
}

export function useNotifications() {
  return useQuery({ queryKey: queryKeys.notifications, queryFn: api.notifications.list });
}
