import { sendJson } from "../middleware/http.js";
import { AuthorModel } from "../models/author.model.js";

export function listAuthors(_req, res) {
  return sendJson(res, AuthorModel.findAll());
}

export function getAuthorById(_req, res, id) {
  return sendJson(res, AuthorModel.findById(id));
}
