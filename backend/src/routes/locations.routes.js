import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/locations.controller.js";

export async function handleLocationsRoutes(req, res, method, segments, url) {
  if (segments.length === 1 && method === "GET") {
    ctrl.listLocations(req, res, url);
    return true;
  }
  if (segments[1] === "tree" && method === "GET") {
    ctrl.getLocationTree(req, res);
    return true;
  }
  if (segments[1] === "reorder" && method === "POST") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.reorderLocations(req, res);
    return true;
  }
  if (segments[1] && method === "GET") {
    ctrl.getLocationBySlug(req, res, segments[1]);
    return true;
  }
  if (segments.length === 1 && method === "POST") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.saveLocation(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    if (!requireAuth(req, res, ["admin", "editor"])) return true;
    await ctrl.deleteLocation(req, res, segments[1]);
    return true;
  }
  return false;
}
