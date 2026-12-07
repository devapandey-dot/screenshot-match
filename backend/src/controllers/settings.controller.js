import { parseBody, sendJson } from "../middleware/http.js";
import { SettingsModel } from "../models/settings.model.js";

export function getSettings(_req, res) {
  return sendJson(res, SettingsModel.get());
}

export async function updateSettings(req, res) {
  return sendJson(res, await SettingsModel.update(await parseBody(req)));
}
