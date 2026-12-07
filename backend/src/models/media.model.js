import { getDB, saveDB } from "../config/db.js";

export const MediaModel = {
  findAll() {
    return getDB().media;
  },
  async upsert(item) {
    const db = getDB();
    const idx = db.media.findIndex((m) => m.id === item.id);
    if (idx >= 0) db.media[idx] = item;
    else db.media.unshift(item);
    await saveDB();
    return item;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.media.findIndex((m) => m.id === id);
    if (idx >= 0) db.media.splice(idx, 1);
    await saveDB();
    return id;
  },
};
