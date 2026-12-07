import { parseBody, sendJson } from "../middleware/http.js";
import { AdModel } from "../models/ad.model.js";

export function listAds(_req, res) {
  return sendJson(res, AdModel.findAll());
}

export async function saveAd(req, res) {
  return sendJson(res, await AdModel.upsert(await parseBody(req)));
}

export async function deleteAd(_req, res, id) {
  return sendJson(res, { deleted: await AdModel.remove(id) });
}
