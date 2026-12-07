import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/layout.controller.js";

export async function handleLayoutRoutes(req, res, method, segments) {
  if (segments.length === 1 && method === "GET") {
    ctrl.getLayout(req, res);
    return true;
  }
  if (segments[1] === "header-menu" && method === "PUT") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.updateHeaderMenu(req, res);
    return true;
  }
  if (segments[1] === "footer" && method === "PUT") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.updateFooter(req, res);
    return true;
  }
  return false;
}
