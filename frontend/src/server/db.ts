import { mockArticles } from "../mocks/articles";
import { mockAuthors, mockCategories, mockTags } from "../mocks/categories";
import { mockLocations } from "../mocks/locations";
import { mockLayout, mockPages, mockSiteSettings } from "../mocks/site";
import {
  mockAdminUsers,
  mockAds,
  mockAuditLogs,
  mockMedia,
  mockNotifications,
  mockRedirects,
  mockRevisions,
} from "../mocks/admin";
import type {
  AdminNotification,
  AdminUser,
  AdSlotConfig,
  Article,
  ArticleRevision,
  AuditLogEntry,
  Author,
  Category,
  FooterConfig,
  Location,
  LocationTreeNode,
  MediaItem,
  Menu,
  Page,
  RedirectRule,
  SiteSettings,
  Tag,
} from "../types";

export interface DbStore {
  articles: Article[];
  categories: Category[];
  locations: Location[];
  tags: Tag[];
  authors: Author[];
  headerMenu: Menu;
  footer: FooterConfig;
  settings: SiteSettings;
  pages: Page[];
  media: MediaItem[];
  redirects: RedirectRule[];
  ads: AdSlotConfig[];
  users: AdminUser[];
  auditLogs: AuditLogEntry[];
  revisions: ArticleRevision[];
  notifications: AdminNotification[];
}

export function createInitialDb(): DbStore {
  return {
    articles: structuredClone(mockArticles),
    categories: structuredClone(mockCategories),
    locations: structuredClone(mockLocations),
    tags: structuredClone(mockTags),
    authors: structuredClone(mockAuthors),
    headerMenu: structuredClone(mockLayout.headerMenu),
    footer: structuredClone(mockLayout.footer),
    settings: structuredClone(mockSiteSettings),
    pages: structuredClone(mockPages),
    media: structuredClone(mockMedia),
    redirects: structuredClone(mockRedirects),
    ads: structuredClone(mockAds),
    users: structuredClone(mockAdminUsers),
    auditLogs: structuredClone(mockAuditLogs),
    revisions: structuredClone(mockRevisions),
    notifications: structuredClone(mockNotifications),
  };
}

let memoryDb: DbStore | null = null;

export function getMemoryDb(): DbStore {
  if (!memoryDb) {
    memoryDb = createInitialDb();
  }
  return memoryDb;
}

export function buildLocationTree(locations: Location[]): LocationTreeNode[] {
  const byId = new Map<string, LocationTreeNode>();
  for (const loc of locations) {
    byId.set(loc.id, { ...loc, children: [] });
  }
  const roots: LocationTreeNode[] = [];
  for (const node of byId.values()) {
    if (node.parentId && byId.has(node.parentId)) {
      byId.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortNodes = (nodes: LocationTreeNode[]) => {
    nodes.sort((a, b) => a.order - b.order);
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(roots);
  return roots;
}
