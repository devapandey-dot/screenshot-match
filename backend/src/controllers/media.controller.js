import { parseBody, sendJson } from "../middleware/http.js";
import { MediaModel } from "../models/media.model.js";

export function listMedia(_req, res) {
  return sendJson(res, MediaModel.findAll());
}

export async function saveMedia(req, res) {
  return sendJson(res, await MediaModel.upsert(await parseBody(req)));
}

export async function deleteMedia(_req, res, id) {
  return sendJson(res, { deleted: await MediaModel.remove(id) });
}
