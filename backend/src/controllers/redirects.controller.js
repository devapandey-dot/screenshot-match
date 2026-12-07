import { parseBody, sendJson } from "../middleware/http.js";
import { RedirectModel } from "../models/redirect.model.js";

export function listRedirects(_req, res) {
  return sendJson(res, RedirectModel.findAll());
}

export async function saveRedirect(req, res) {
  return sendJson(res, await RedirectModel.upsert(await parseBody(req)));
}

export async function importRedirects(req, res) {
  const { rules } = await parseBody(req);
  return sendJson(res, { imported: await RedirectModel.importMany(rules) });
}

export async function deleteRedirect(_req, res, id) {
  return sendJson(res, { deleted: await RedirectModel.remove(id) });
}
