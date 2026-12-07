import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/users.controller.js";

export async function handleUsersRoutes(req, res, method, segments) {
  if (!requireAuth(req, res, ["admin"])) return true;
  if (segments.length === 1 && method === "GET") {
    ctrl.listUsers(req, res);
    return true;
  }
  if (segments.length === 1 && (method === "POST" || method === "PUT")) {
    await ctrl.saveUser(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    await ctrl.deleteUser(req, res, segments[1]);
    return true;
  }
  return false;
}
