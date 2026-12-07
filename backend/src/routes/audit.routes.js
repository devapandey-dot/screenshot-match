import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/audit.controller.js";

export async function handleAuditRoutes(req, res, method, resource) {
  if (resource === "notifications" && method === "GET") {
    if (!requireAuth(req, res)) return true;
    ctrl.listNotifications(req, res);
    return true;
  }
  if (resource === "audit-logs") {
    if (!requireAuth(req, res, ["admin"])) return true;
    if (method === "GET") {
      ctrl.listAuditLogs(req, res);
      return true;
    }
    if (method === "POST") {
      await ctrl.recordAuditLog(req, res);
      return true;
    }
  }
  return false;
}
