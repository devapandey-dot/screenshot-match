import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/settings.controller.js";

export async function handleSettingsRoutes(req, res, method) {
  if (method === "GET") {
    ctrl.getSettings(req, res);
    return true;
  }
  if (method === "PUT" || method === "POST") {
    if (!requireAuth(req, res, ["admin"])) return true;
    await ctrl.updateSettings(req, res);
    return true;
  }
  return false;
}
