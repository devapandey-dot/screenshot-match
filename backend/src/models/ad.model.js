import { getDB, saveDB } from "../config/db.js";

export const AdModel = {
  findAll() {
    return getDB().ads;
  },
  async upsert(ad) {
    const db = getDB();
    const idx = db.ads.findIndex((a) => a.id === ad.id);
    if (idx >= 0) db.ads[idx] = ad;
    else db.ads.unshift(ad);
    await saveDB();
    return ad;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.ads.findIndex((a) => a.id === id);
    if (idx >= 0) db.ads.splice(idx, 1);
    await saveDB();
    return id;
  },
};
