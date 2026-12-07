import * as ctrl from "../controllers/authors.controller.js";

export async function handleAuthorsRoutes(req, res, method, segments) {
  if (segments.length === 1 && method === "GET") {
    ctrl.listAuthors(req, res);
    return true;
  }
  if (segments[1] && method === "GET") {
    ctrl.getAuthorById(req, res, segments[1]);
    return true;
  }
  return false;
}
