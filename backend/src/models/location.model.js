import { getDB, saveDB } from "../config/db.js";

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

export const LocationModel = {
  findAll(type) {
    return getDB().locations.filter((l) => !type || l.type === type);
  },
  getTree() {
    return buildLocationTree(getDB().locations);
  },
  findBySlug(slug) {
    return getDB().locations.find((l) => l.slug === slug) ?? null;
  },
  async upsert(loc) {
    const db = getDB();
    const idx = db.locations.findIndex((l) => l.id === loc.id);
    if (idx >= 0) db.locations[idx] = loc;
    else db.locations.push(loc);
    await saveDB();
    return loc;
  },
  async reorder(orderedIds) {
    const db = getDB();
    orderedIds?.forEach((id, i) => {
      const found = db.locations.find((l) => l.id === id);
      if (found) found.order = i + 1;
    });
    await saveDB();
    return buildLocationTree(db.locations);
  },
  async remove(id) {
    const db = getDB();
    const idx = db.locations.findIndex((l) => l.id === id);
    if (idx >= 0) db.locations.splice(idx, 1);
    await saveDB();
    return id;
  },
};
