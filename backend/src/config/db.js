import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "../../data/db.json");

const DEFAULT_DB = {
  articles: [],
  categories: [
    { id: "cat-trending", name: "ट्रेंडिंग", slug: "trending", order: 1, showOnHome: true, color: "#D10000" },
    { id: "cat-crime", name: "अपराध", slug: "apradh", order: 2, showOnHome: true, color: "#8F0000" },
    { id: "cat-sports", name: "खेल", slug: "khel", order: 3, showOnHome: true, color: "#287A58" },
    { id: "cat-politics", name: "राजनीति", slug: "rajniti", order: 4, showOnHome: true, color: "#345D8A" },
  ],
  locations: [],
  tags: [],
  authors: [
    { id: "author-city-desk", displayName: "शहर डेस्क", slug: "city-desk", avatarUrl: null, bio: "जबलपुर समाचार डेस्क", role: "डेस्क" },
  ],
  headerMenu: {
    id: "menu-header",
    placement: "header",
    items: [
      { id: "nav-trending", label: "ट्रेंडिंग", type: "category", refId: "cat-trending", url: null, order: 1, isActive: true, openInNewTab: false, children: [] },
      { id: "nav-crime", label: "अपराध", type: "category", refId: "cat-crime", url: null, order: 2, isActive: true, openInNewTab: false, children: [] },
      { id: "nav-sports", label: "खेल", type: "category", refId: "cat-sports", url: null, order: 3, isActive: true, openInNewTab: false, children: [] },
      { id: "nav-jabalpur", label: "जबलपुर", type: "location-mega", refId: "jabalpur", url: null, order: 4, isActive: true, openInNewTab: false, children: [] },
    ],
  },
  footer: {
    aboutText: "जबलपुर शहर और आसपास की स्थानीय खबरें।",
    columns: [],
    social: { facebook: null, instagram: null, youtube: null, x: null },
    contact: { phone: null, email: null },
    copyright: "© जबलपुर ब्रेकिंग",
  },
  settings: {
    siteName: "जबलपुर ब्रेकिंग",
    logo: "/logo.png",
    theme: {
      primary: "#dc2626",
      primaryDark: "#991b1b",
      primarySoft: "#fee2e2",
      ink: "#111111",
      muted: "#6b4f4f",
      line: "#f1d4d4",
      surface: "#ffffff",
      background: "#fff6f6",
      darkBackground: "#12090a",
      darkCard: "#1b0f11",
    },
    social: { facebook: null, instagram: null, youtube: null, x: null },
    defaultSEO: {
      focusKeyword: "जबलपुर खबर",
      metaTitle: "जबलपुर ब्रेकिंग | स्थानीय खबरें",
      metaDescription: "जबलपुर शहर और आसपास की स्थानीय खबरें।",
      canonicalUrl: null,
      includeInSitemap: true,
      noindex: false,
      nofollow: false,
      showTOC: false,
      og: { title: "जबलपुर ब्रेकिंग", description: "", image: "" },
      twitter: { title: "जबलपुर ब्रेकिंग", description: "", image: "" },
    },
  },
  pages: [],
  media: [],
  redirects: [],
  ads: [],
  users: [
    {
      id: "usr-1",
      name: "Aman Sharma",
      email: "aman@jabalpurbreaking.com",
      role: "admin",
      status: "active",
      avatarInitials: "AS",
      lastActive: "Online",
      articlesCount: 142,
    },
  ],
  auditLogs: [],
  revisions: [],
  notifications: [],
};

let dbCache = null;

export async function connectDB() {
  if (dbCache) return dbCache;
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    dbCache = JSON.parse(raw);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    dbCache = structuredClone(DEFAULT_DB);
    await fs.writeFile(DB_PATH, JSON.stringify(dbCache, null, 2), "utf8");
  }
  return dbCache;
}

export async function saveDB() {
  if (!dbCache) return;
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(dbCache, null, 2), "utf8");
}

export function getDB() {
  if (!dbCache) throw new Error("Database not initialized. Call connectDB() first.");
  return dbCache;
}
