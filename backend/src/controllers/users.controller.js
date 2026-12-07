import { parseBody, sendJson } from "../middleware/http.js";
import { UserModel } from "../models/user.model.js";

export function listUsers(_req, res) {
  return sendJson(res, UserModel.findAll());
}

export async function saveUser(req, res) {
  return sendJson(res, await UserModel.upsert(await parseBody(req)));
}

export async function deleteUser(_req, res, id) {
  return sendJson(res, { deleted: await UserModel.remove(id) });
}
