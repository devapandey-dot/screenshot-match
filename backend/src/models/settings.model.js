import { getDB, saveDB } from "../config/db.js";

export const SettingsModel = {
  get() {
    return getDB().settings;
  },
  async update(settings) {
    const db = getDB();
    db.settings = settings;
    await saveDB();
    return db.settings;
  },
};
