import { getDB, saveDB } from "../config/db.js";

export const CategoryModel = {
  findAll() {
    return [...getDB().categories].sort((a, b) => a.order - b.order);
  },
  findBySlug(slug) {
    return getDB().categories.find((c) => c.slug === slug) ?? null;
  },
  async upsert(category) {
    const db = getDB();
    const idx = db.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) db.categories[idx] = category;
    else db.categories.push(category);
    await saveDB();
    return category;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx >= 0) db.categories.splice(idx, 1);
    await saveDB();
    return id;
  },
};
