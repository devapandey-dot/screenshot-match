import { parseBody, sendJson } from "../middleware/http.js";
import { AuditModel } from "../models/audit.model.js";

export function listAuditLogs(_req, res) {
  return sendJson(res, AuditModel.findAll());
}

export async function recordAuditLog(req, res) {
  return sendJson(res, await AuditModel.record(await parseBody(req)));
}

export function listNotifications(_req, res) {
  return sendJson(res, AuditModel.findNotifications());
}
