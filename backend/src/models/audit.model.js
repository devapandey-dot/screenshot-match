import { getDB, saveDB } from "../config/db.js";

export const AuditModel = {
  findAll() {
    return getDB().auditLogs;
  },
  findNotifications() {
    return getDB().notifications;
  },
  async record(entry) {
    const db = getDB();
    const created = {
      ...entry,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    db.auditLogs.unshift(created);
    await saveDB();
    return created;
  },
};
