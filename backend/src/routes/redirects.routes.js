import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/redirects.controller.js";

export async function handleRedirectsRoutes(req, res, method, segments) {
  if (!requireAuth(req, res, ["admin"])) return true;
  if (segments[1] === "import" && method === "POST") {
    await ctrl.importRedirects(req, res);
    return true;
  }
  if (segments.length === 1 && method === "GET") {
    ctrl.listRedirects(req, res);
    return true;
  }
  if (segments.length === 1 && (method === "POST" || method === "PUT")) {
    await ctrl.saveRedirect(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    await ctrl.deleteRedirect(req, res, segments[1]);
    return true;
  }
  return false;
}
