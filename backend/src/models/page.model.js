import { getDB, saveDB } from "../config/db.js";

export const PageModel = {
  findAll() {
    return getDB().pages;
  },
  findById(id) {
    const pages = getDB().pages;
    return pages.find((p) => p.id === id || p.slug === id) ?? pages[0] ?? null;
  },
  findBySlug(slug) {
    return getDB().pages.find((p) => p.slug === slug) ?? null;
  },
  async upsert(page) {
    const db = getDB();
    const idx = db.pages.findIndex((p) => p.id === page.id);
    if (idx >= 0) db.pages[idx] = page;
    else db.pages.push(page);
    await saveDB();
    return page;
  },
};
