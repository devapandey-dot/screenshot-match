import { parseBody, sendJson } from "../middleware/http.js";
import { LayoutModel } from "../models/layout.model.js";

export function getLayout(_req, res) {
  return sendJson(res, LayoutModel.get());
}

export async function updateHeaderMenu(req, res) {
  const { items } = await parseBody(req);
  return sendJson(res, await LayoutModel.updateHeaderMenu(items));
}

export async function updateFooter(req, res) {
  return sendJson(res, await LayoutModel.updateFooter(await parseBody(req)));
}
