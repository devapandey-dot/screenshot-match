import { getDB } from "../config/db.js";
import { sendJson } from "../middleware/http.js";
import { handleAuthRoutes } from "./auth.routes.js";
import { handleArticlesRoutes } from "./articles.routes.js";
import { handleCategoriesRoutes } from "./categories.routes.js";
import { handleLocationsRoutes } from "./locations.routes.js";
import { handleTagsRoutes } from "./tags.routes.js";
import { handleAuthorsRoutes } from "./authors.routes.js";
import { handleLayoutRoutes } from "./layout.routes.js";
import { handlePagesRoutes } from "./pages.routes.js";
import { handleSettingsRoutes } from "./settings.routes.js";
import { handleMediaRoutes } from "./media.routes.js";
import { handleRedirectsRoutes } from "./redirects.routes.js";
import { handleAdsRoutes } from "./ads.routes.js";
import { handleUsersRoutes } from "./users.routes.js";
import { handleAuditRoutes } from "./audit.routes.js";

export async function routeApi(req, res, url) {
  const method = (req.method ?? "GET").toUpperCase();
  const pathname = url.pathname;
  const segments = pathname.slice("/api/".length).split("/").filter(Boolean);
  const resource = segments[0];

  if (resource === "health" && method === "GET") {
    const db = getDB();
    return sendJson(res, {
      ok: true,
      service: "jbp-news-backend",
      articles: db.articles.length,
      categories: db.categories.length,
      timestamp: new Date().toISOString(),
    });
  }

  let handled = false;
  if (resource === "auth") handled = await handleAuthRoutes(req, res, method, segments);
  else if (resource === "articles") handled = await handleArticlesRoutes(req, res, method, segments, url);
  else if (resource === "categories") handled = await handleCategoriesRoutes(req, res, method, segments);
  else if (resource === "locations") handled = await handleLocationsRoutes(req, res, method, segments, url);
  else if (resource === "tags") handled = await handleTagsRoutes(req, res, method, segments);
  else if (resource === "authors") handled = await handleAuthorsRoutes(req, res, method, segments);
  else if (resource === "layout") handled = await handleLayoutRoutes(req, res, method, segments);
  else if (resource === "pages") handled = await handlePagesRoutes(req, res, method, segments);
  else if (resource === "settings") handled = await handleSettingsRoutes(req, res, method);
  else if (resource === "media") handled = await handleMediaRoutes(req, res, method, segments);
  else if (resource === "redirects") handled = await handleRedirectsRoutes(req, res, method, segments);
  else if (resource === "ads") handled = await handleAdsRoutes(req, res, method, segments);
  else if (resource === "users") handled = await handleUsersRoutes(req, res, method, segments);
  else if (resource === "audit-logs" || resource === "notifications") {
    handled = await handleAuditRoutes(req, res, method, resource);
  }

  if (!handled) {
    return sendJson(res, { error: `Route not found: ${method} ${pathname}` }, 404);
  }
}
