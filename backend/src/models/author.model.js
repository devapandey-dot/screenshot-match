import { getDB } from "../config/db.js";

export const AuthorModel = {
  findAll() {
    return getDB().authors;
  },
  findById(id) {
    return getDB().authors.find((a) => a.id === id) ?? null;
  },
};
