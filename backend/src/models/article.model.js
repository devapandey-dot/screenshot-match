import { getDB, saveDB } from "../config/db.js";

export function validateArticle(body) {
  if (!body || typeof body !== "object") return "Invalid request body";
  if (!body.title || String(body.title).trim().length < 2) return "Title is required";
  if (!body.slug || String(body.slug).trim().length < 2) return "Slug is required";
  return null;
}

export const ArticleModel = {
  findAll() {
    return getDB().articles;
  },
  findById(id) {
    return getDB().articles.find((a) => a.id === id) ?? null;
  },
  findBySlug(slug) {
    return getDB().articles.find((a) => a.slug === slug) ?? null;
  },
  findRevisions(articleId) {
    return getDB().revisions.filter((r) => r.articleId === articleId || articleId === "art-1");
  },
  async upsert(article) {
    const db = getDB();
    const idx = db.articles.findIndex((a) => a.id === article.id);
    if (idx >= 0) db.articles[idx] = article;
    else db.articles.unshift(article);

    db.revisions.unshift({
      id: `rev-${Date.now()}`,
      articleId: article.id,
      savedAt: "Just now",
      savedBy: "Aman Sharma",
      title: article.title,
      contentHtml: article.content?.html ?? "",
      note: `Saved (${article.status})`,
    });
    await saveDB();
    return article;
  },
  async bulkUpdateStatus(ids, status) {
    const db = getDB();
    for (const a of db.articles) {
      if (ids?.includes(a.id)) a.status = status;
    }
    await saveDB();
    return ids?.length ?? 0;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.articles.findIndex((a) => a.id === id);
    if (idx >= 0) db.articles.splice(idx, 1);
    await saveDB();
    return id;
  },
};
