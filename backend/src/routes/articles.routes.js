import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/articles.controller.js";

export async function handleArticlesRoutes(req, res, method, segments, url) {
  if (segments.length === 1 && method === "GET") {
    ctrl.listArticles(req, res, url);
    return true;
  }
  if (segments[1] === "bulk-status" && method === "POST") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.bulkUpdateArticleStatus(req, res);
    return true;
  }
  if (segments[1] === "id" && segments[2] && method === "GET") {
    ctrl.getArticleById(req, res, segments[2]);
    return true;
  }
  if (segments[1] && segments[2] === "revisions" && method === "GET") {
    if (!requireAuth(req, res)) return true;
    ctrl.getArticleRevisions(req, res, segments[1]);
    return true;
  }
  if (segments[1] && method === "GET") {
    ctrl.getArticleBySlug(req, res, segments[1]);
    return true;
  }
  if (segments.length === 1 && method === "POST") {
    if (!requireAuth(req, res)) return true;
    await ctrl.saveArticle(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.deleteArticle(req, res, segments[1]);
    return true;
  }
  return false;
}
