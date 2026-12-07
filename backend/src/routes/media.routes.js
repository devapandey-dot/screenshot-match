import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/media.controller.js";

export async function handleMediaRoutes(req, res, method, segments) {
  if (segments.length === 1 && method === "GET") {
    if (!requireAuth(req, res)) return true;
    ctrl.listMedia(req, res);
    return true;
  }
  if (segments.length === 1 && (method === "POST" || method === "PUT")) {
    if (!requireAuth(req, res)) return true;
    await ctrl.saveMedia(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.deleteMedia(req, res, segments[1]);
    return true;
  }
  return false;
}
