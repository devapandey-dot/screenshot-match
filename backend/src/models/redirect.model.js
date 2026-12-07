import { getDB, saveDB } from "../config/db.js";

export const RedirectModel = {
  findAll() {
    return getDB().redirects;
  },
  async upsert(rule) {
    const db = getDB();
    const idx = db.redirects.findIndex((r) => r.id === rule.id);
    if (idx >= 0) db.redirects[idx] = rule;
    else db.redirects.unshift(rule);
    await saveDB();
    return rule;
  },
  async importMany(rules) {
    const db = getDB();
    db.redirects.unshift(...(rules ?? []));
    await saveDB();
    return rules?.length ?? 0;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.redirects.findIndex((r) => r.id === id);
    if (idx >= 0) db.redirects.splice(idx, 1);
    await saveDB();
    return id;
  },
};
