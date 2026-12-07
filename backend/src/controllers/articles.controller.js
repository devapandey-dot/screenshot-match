import { parseBody, sendJson } from "../middleware/http.js";
import { ArticleModel, validateArticle } from "../models/article.model.js";
import { CategoryModel } from "../models/category.model.js";
import { LocationModel } from "../models/location.model.js";
import { TagModel } from "../models/tag.model.js";

export function listArticles(_req, res, url) {
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const pageSize = Math.max(1, Number(url.searchParams.get("pageSize") ?? 20));
  const status = url.searchParams.get("status");
  const categorySlug = url.searchParams.get("categorySlug");
  const locationSlug = url.searchParams.get("locationSlug");
  const tagSlug = url.searchParams.get("tagSlug");
  const authorId = url.searchParams.get("authorId");
  const excludeId = url.searchParams.get("excludeId");
  const isBreaking = url.searchParams.get("isBreaking");
  const isFeatured = url.searchParams.get("isFeatured");
  const isTrending = url.searchParams.get("isTrending");
  const publishAfter = url.searchParams.get("publishAfter");
  const sort = url.searchParams.get("sort");
  const search = url.searchParams.get("search")?.trim().toLocaleLowerCase("hi");

  const category = categorySlug ? CategoryModel.findBySlug(categorySlug) : undefined;
  const location = locationSlug ? LocationModel.findBySlug(locationSlug) : undefined;
  const tag = tagSlug ? TagModel.findBySlug(tagSlug) : undefined;

  const filtered = ArticleModel.findAll().filter((article) => {
    if (status && article.status !== status) return false;
    if (categorySlug && article.categoryId !== category?.id) return false;
    if (tagSlug && (!tag || !article.tagIds?.includes(tag.id))) return false;
    if (authorId && article.authorId !== authorId) return false;
    if (excludeId && article.id === excludeId) return false;
    if (isBreaking === "true" && !article.flags?.isBreaking) return false;
    if (isFeatured === "true" && !article.flags?.isFeatured) return false;
    if (isTrending === "true" && !article.flags?.isTrending) return false;
    if (publishAfter && article.publishAt < publishAfter) return false;
    if (search && !`${article.title} ${article.excerpt}`.toLocaleLowerCase("hi").includes(search)) return false;
    if (location?.type === "zone" && article.location?.zoneId !== location.id) return false;
    if (location?.type === "area" && article.location?.areaId !== location.id) return false;
    if (location?.type === "nearby" && article.nearbyAreaId !== location.id) return false;
    if (locationSlug && !location) return false;
    return true;
  });

  const sorted = [...filtered];
  if (sort === "views") sorted.sort((a, b) => b.views - a.views);
  else sorted.sort((a, b) => b.publishAt.localeCompare(a.publishAt));

  return sendJson(res, {
    items: sorted.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
  });
}

export function getArticleById(_req, res, id) {
  return sendJson(res, ArticleModel.findById(id));
}

export function getArticleBySlug(_req, res, slug) {
  return sendJson(res, ArticleModel.findBySlug(slug));
}

export function getArticleRevisions(_req, res, id) {
  return sendJson(res, ArticleModel.findRevisions(id));
}

export async function saveArticle(req, res) {
  const article = await parseBody(req);
  const err = validateArticle(article);
  if (err) return sendJson(res, { error: err }, 400);
  return sendJson(res, await ArticleModel.upsert(article));
}

export async function bulkUpdateArticleStatus(req, res) {
  const body = await parseBody(req);
  const updated = await ArticleModel.bulkUpdateStatus(body.ids, body.status);
  return sendJson(res, { updated });
}

export async function deleteArticle(_req, res, id) {
  return sendJson(res, { deleted: await ArticleModel.remove(id) });
}
