import { parseBody, sendJson } from "../middleware/http.js";
import { PageModel } from "../models/page.model.js";

export function listPages(_req, res) {
  return sendJson(res, PageModel.findAll());
}

export function getPageById(_req, res, id) {
  return sendJson(res, PageModel.findById(id));
}

export function getPageBySlug(_req, res, slug) {
  return sendJson(res, PageModel.findBySlug(slug));
}

export async function savePage(req, res) {
  return sendJson(res, await PageModel.upsert(await parseBody(req)));
}
