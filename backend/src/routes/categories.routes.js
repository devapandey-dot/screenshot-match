import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/categories.controller.js";

export async function handleCategoriesRoutes(req, res, method, segments) {
  if (segments.length === 1 && method === "GET") {
    ctrl.listCategories(req, res);
    return true;
  }
  if (segments[1] && method === "GET") {
    ctrl.getCategoryBySlug(req, res, segments[1]);
    return true;
  }
  if (segments.length === 1 && method === "POST") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.saveCategory(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.deleteCategory(req, res, segments[1]);
    return true;
  }
  return false;
}
