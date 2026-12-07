import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/pages.controller.js";

export async function handlePagesRoutes(req, res, method, segments) {
  if (segments.length === 1 && method === "GET") {
    ctrl.listPages(req, res);
    return true;
  }
  if (segments[1] === "id" && segments[2] && method === "GET") {
    ctrl.getPageById(req, res, segments[2]);
    return true;
  }
  if (segments[1] && method === "GET") {
    ctrl.getPageBySlug(req, res, segments[1]);
    return true;
  }
  if (segments.length === 1 && method === "POST") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.savePage(req, res);
    return true;
  }
  return false;
}
