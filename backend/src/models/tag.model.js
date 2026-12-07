import { getDB, saveDB } from "../config/db.js";

export const TagModel = {
  findAll() {
    return getDB().tags;
  },
  findBySlug(slug) {
    return getDB().tags.find((t) => t.slug === slug) ?? null;
  },
  async upsert(tag) {
    const db = getDB();
    const idx = db.tags.findIndex((t) => t.id === tag.id);
    if (idx >= 0) db.tags[idx] = tag;
    else db.tags.push(tag);
    await saveDB();
    return tag;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.tags.findIndex((t) => t.id === id);
    if (idx >= 0) db.tags.splice(idx, 1);
    await saveDB();
    return id;
  },
};
