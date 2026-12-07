import { parseBody, sendJson } from "../middleware/http.js";
import { LocationModel } from "../models/location.model.js";

export function listLocations(_req, res, url) {
  return sendJson(res, LocationModel.findAll(url.searchParams.get("type")));
}

export function getLocationTree(_req, res) {
  return sendJson(res, LocationModel.getTree());
}

export function getLocationBySlug(_req, res, slug) {
  return sendJson(res, LocationModel.findBySlug(slug));
}

export async function saveLocation(req, res) {
  return sendJson(res, await LocationModel.upsert(await parseBody(req)));
}

export async function reorderLocations(req, res) {
  const { orderedIds } = await parseBody(req);
  return sendJson(res, await LocationModel.reorder(orderedIds));
}

export async function deleteLocation(_req, res, id) {
  return sendJson(res, { deleted: await LocationModel.remove(id) });
}
