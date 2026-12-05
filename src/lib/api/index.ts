import { mockArticles } from "@/mocks/articles";
import { mockAuthors, mockCategories, mockTags } from "@/mocks/categories";
import { mockLocationTree, mockLocations } from "@/mocks/locations";
import { mockLayout, mockPages, mockSiteSettings } from "@/mocks/site";
import type { ArticleListParams, LocationType } from "@/types";

async function mockResponse<T>(value: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 35));
  return structuredClone(value);
}

function listArticles(params: ArticleListParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 20);
  const category = params.categorySlug
    ? mockCategories.find((item) => item.slug === params.categorySlug)
    : undefined;
  const location = params.locationSlug
    ? mockLocations.find((item) => item.slug === params.locationSlug)
    : undefined;
  const tag = params.tagSlug ? mockTags.find((item) => item.slug === params.tagSlug) : undefined;
  const search = params.search?.trim().toLocaleLowerCase("hi");

  const filtered = mockArticles.filter((article) => {
    if (params.status && article.status !== params.status) return false;
    if (params.categorySlug && article.categoryId !== category?.id) return false;
    if (params.tagSlug && !tag?.id) return false;
    if (params.tagSlug && !article.tagIds.includes(tag.id)) return false;
    if (params.authorId && article.authorId !== params.authorId) return false;
    if (params.excludeId && article.id === params.excludeId) return false;
    if (params.isBreaking !== undefined && article.flags.isBreaking !== params.isBreaking) return false;
    if (params.isFeatured !== undefined && article.flags.isFeatured !== params.isFeatured) return false;
    if (params.isTrending !== undefined && article.flags.isTrending !== params.isTrending) return false;
    if (params.publishAfter && article.publishAt < params.publishAfter) return false;
    if (search && !`${article.title} ${article.excerpt}`.toLocaleLowerCase("hi").includes(search)) {
      return false;
    }
    if (location?.type === "zone" && article.location.zoneId !== location.id) return false;
    if (location?.type === "area" && article.location.areaId !== location.id) return false;
    if (location?.type === "nearby" && article.nearbyAreaId !== location.id) return false;
    if (params.locationSlug && !location) return false;
    return true;
  });

  const sorted = [...filtered];
  if (params.sort === "views") {
    sorted.sort((a, b) => b.views - a.views);
  } else {
    sorted.sort((a, b) => b.publishAt.localeCompare(a.publishAt));
  }

  return mockResponse({
    items: sorted.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
  });
}

export const api = {
  articles: {
    list: listArticles,
    getBySlug: (slug: string) => mockResponse(mockArticles.find((item) => item.slug === slug) ?? null),
  },
  categories: {
    list: () => mockResponse([...mockCategories].sort((left, right) => left.order - right.order)),
    getBySlug: (slug: string) => mockResponse(mockCategories.find((item) => item.slug === slug) ?? null),
  },
  locations: {
    list: (type?: LocationType) =>
      mockResponse(mockLocations.filter((item) => !type || item.type === type)),
    tree: () => mockResponse(mockLocationTree),
    getBySlug: (slug: string) => mockResponse(mockLocations.find((item) => item.slug === slug) ?? null),
  },
  tags: {
    list: () => mockResponse(mockTags),
    getBySlug: (slug: string) => mockResponse(mockTags.find((item) => item.slug === slug) ?? null),
  },
  authors: {
    list: () => mockResponse(mockAuthors),
    getById: (id: string) => mockResponse(mockAuthors.find((item) => item.id === id) ?? null),
  },
  layout: {
    get: () => mockResponse(mockLayout),
  },
  settings: {
    get: () => mockResponse(mockSiteSettings),
  },
  pages: {
    list: () => mockResponse(mockPages),
    getBySlug: (slug: string) => mockResponse(mockPages.find((item) => item.slug === slug) ?? null),
  },
};