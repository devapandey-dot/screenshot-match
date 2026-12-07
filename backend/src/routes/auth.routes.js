import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/auth.controller.js";

export async function handleAuthRoutes(req, res, method, segments) {
  if (segments[1] === "login" && method === "POST") return ctrl.login(req, res);
  if (segments[1] === "me" && method === "GET") {
    if (!requireAuth(req, res)) return true;
    ctrl.me(req, res);
    return true;
  }
  return false;
}
