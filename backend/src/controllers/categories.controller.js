import { parseBody, sendJson } from "../middleware/http.js";
import { CategoryModel } from "../models/category.model.js";

export function listCategories(_req, res) {
  return sendJson(res, CategoryModel.findAll());
}

export function getCategoryBySlug(_req, res, slug) {
  return sendJson(res, CategoryModel.findBySlug(slug));
}

export async function saveCategory(req, res) {
  const cat = await parseBody(req);
  return sendJson(res, await CategoryModel.upsert(cat));
}

export async function deleteCategory(_req, res, id) {
  return sendJson(res, { deleted: await CategoryModel.remove(id) });
}
