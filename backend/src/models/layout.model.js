import { getDB, saveDB } from "../config/db.js";

export const LayoutModel = {
  get() {
    const db = getDB();
    return { headerMenu: db.headerMenu, footer: db.footer };
  },
  async updateHeaderMenu(items) {
    const db = getDB();
    db.headerMenu.items = items ?? [];
    await saveDB();
    return db.headerMenu;
  },
  async updateFooter(footer) {
    const db = getDB();
    db.footer = footer;
    await saveDB();
    return db.footer;
  },
};
