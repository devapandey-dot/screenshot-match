import { parseBody, sendJson } from "../middleware/http.js";
import { TagModel } from "../models/tag.model.js";

export function listTags(_req, res) {
  return sendJson(res, TagModel.findAll());
}

export function getTagBySlug(_req, res, slug) {
  return sendJson(res, TagModel.findBySlug(slug));
}

export async function saveTag(req, res) {
  return sendJson(res, await TagModel.upsert(await parseBody(req)));
}

export async function deleteTag(_req, res, id) {
  return sendJson(res, { deleted: await TagModel.remove(id) });
}
