import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/ads.controller.js";

export async function handleAdsRoutes(req, res, method, segments) {
  if (!requireAuth(req, res, ["admin"])) return true;
  if (segments.length === 1 && method === "GET") {
    ctrl.listAds(req, res);
    return true;
  }
  if (segments.length === 1 && (method === "POST" || method === "PUT")) {
    await ctrl.saveAd(req, res);
    return true;
  }
  if (segments[1] && method === "DELETE") {
    await ctrl.deleteAd(req, res, segments[1]);
    return true;
  }
  return false;
}
