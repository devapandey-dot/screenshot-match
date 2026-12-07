export const COLLECTIONS = {
  ARTICLES: "articles",
  CATEGORIES: "categories",
  LOCATIONS: "locations",
  TAGS: "tags",
  AUTHORS: "authors",
  PAGES: "pages",
  MEDIA: "media",
  REDIRECTS: "redirects",
  ADS: "ads",
  USERS: "users",
  AUDIT_LOGS: "auditLogs",
};

export function validateArticlePayload(body) {
  if (!body || typeof body !== "object") return "Invalid request body";
  if (!body.title || String(body.title).trim().length < 2) return "Title is required";
  if (!body.slug || String(body.slug).trim().length < 2) return "Slug is required";
  return null;

}

export function buildLocationTree(locations) {
  const byId = new Map();
  for (const loc of locations) byId.set(loc.id, { ...loc, children: [] });
  const roots = [];
  for (const node of byId.values()) {
    if (node.parentId && byId.has(node.parentId)) byId.get(node.parentId).children.push(node);
    else roots.push(node);
  }
  const sortNodes = (nodes) => {
    nodes.sort((a, b) => a.order - b.order);
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(roots);
  return roots;
}
