export type ArticleStatus =
  | "draft"
  | "pending"
  | "scheduled"
  | "published"
  | "unpublished"
  | "archived";

export type LocationType = "city" | "zone" | "area" | "nearby";

export type MenuPlacement = "header" | "footer";
export type MenuItemType = "category" | "location-mega" | "page" | "custom-link";

export interface Category {
  id: string;
  name: string;
  slug: string;
  order: number;
  showOnHome: boolean;
  color: string;
}

export interface Location {
  id: string;
  name: string;
  slug: string;
  type: LocationType;
  parentId: string | null;
  order: number;
  isActive: boolean;
}

export interface LocationTreeNode extends Location {
  children: LocationTreeNode[];
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Author {
  id: string;
  displayName: string;
  slug: string;
  avatarUrl: string | null;
  bio: string;
  role: string;
}

export interface RichTextNode {
  type: string;
  text?: string;
  attrs?: Record<string, string | number | boolean | null>;
  marks?: Array<{
    type: string;
    attrs?: Record<string, string | number | boolean | null>;
  }>;
  content?: RichTextNode[];
}

export interface ArticleLink {
  label: string;
  url: string;
  openInNewTab: boolean;
}

export interface FeaturedImage {
  url: string;
  alt: string;
  caption: string;
}

export interface SocialPreview {
  title: string;
  description: string;
  image: string;
}

export interface SEOFields {
  focusKeyword: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string | null;
  includeInSitemap: boolean;
  noindex: boolean;
  nofollow: boolean;
  showTOC: boolean;
  og: SocialPreview;
  twitter: SocialPreview;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  oldSlugs: string[];
  excerpt: string;
  content: {
    json: RichTextNode;
    html: string;
  };
  categoryId: string;
  location: {
    zoneId: string | null;
    areaId: string | null;
  };
  nearbyAreaId: string | null;
  tagIds: string[];
  authorId: string;
  publishAt: string;
  featuredImage: FeaturedImage;
  status: ArticleStatus;
  flags: {
    isBreaking: boolean;
    isFeatured: boolean;
    isTrending: boolean;
  };
  views: number;
  seo: SEOFields;
  links: ArticleLink[];
  seoScore: number;
}

export interface MenuItem {
  id: string;
  label: string;
  type: MenuItemType;
  refId: string | null;
  url: string | null;
  order: number;
  isActive: boolean;
  openInNewTab: boolean;
  children: MenuItem[];
}

export interface Menu {
  id: string;
  placement: MenuPlacement;
  items: MenuItem[];
}

export interface FooterConfig {
  aboutText: string;
  columns: Array<{
    title: string;
    links: MenuItem[];
  }>;
  social: {
    facebook: string | null;
    instagram: string | null;
    youtube: string | null;
    x: string | null;
  };
  contact: {
    phone: string | null;
    email: string | null;
  };
  copyright: string;
}

export interface PageBlock {
  id: string;
  type: string;
  data: Record<string, unknown>;
  order: number;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  blocks: PageBlock[];
  seo: SEOFields;
}

export interface SiteSettings {
  siteName: string;
  logo: string | null;
  font?: "Mukta" | "Noto Sans Devanagari" | "Hind" | undefined;
  theme: {
    primary: string;
    primaryDark: string;
    primarySoft: string;
    ink: string;
    muted: string;
    line: string;
    surface: string;
    background: string;
    darkBackground: string;
    darkCard: string;
  };
  social: FooterConfig["social"];
  defaultSEO: SEOFields;
  analytics?: {
    gaId: string;
    gtmId: string;
    metaPixelId: string;
  };
  notifications?: {
    pushEnabled: boolean;
    breakingPushAuto: boolean;
    digestEmail: string;
  };
}

export type AdminRole = "admin" | "editor" | "reporter";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "active" | "invited" | "suspended";
  avatarInitials: string;
  lastActive: string;
  articlesCount: number;
}

export interface MediaItem {
  id: string;
  url: string;
  filename: string;
  folder: "news" | "banners" | "logos" | "web-stories";
  alt: string;
  caption: string;
  size: string;
  dimensions: string;
  uploadedAt: string;
  usedInCount: number;
}

export interface RedirectRule {
  id: string;
  from: string;
  to: string;
  type: 301 | 302;
  hits: number;
  createdAt: string;
}

export interface AdSlotConfig {
  id: string;
  name: string;
  slot: "header" | "sidebar" | "in-article" | "footer";
  imageUrl: string;
  targetUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  impressions: number;
  clicks: number;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: AdminRole;
  action: "create" | "update" | "publish" | "delete" | "login" | "settings";
  targetType: "article" | "page" | "category" | "location" | "menu" | "user" | "settings" | "redirect" | "ad";
  targetLabel: string;
  details: string;
  timestamp: string;
}

export interface ArticleRevision {
  id: string;
  articleId: string;
  savedAt: string;
  savedBy: string;
  title: string;
  contentHtml: string;
  note: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  href?: string;
}

export interface ArticleSeed {
  title: string;
  slug: string;
  excerpt: string;
  categorySlug: string;
  areaSlug: string;
  tagSlugs: string[];
}

export interface ArticleListParams {
  categorySlug?: string | undefined;
  locationSlug?: string | undefined;
  tagSlug?: string | undefined;
  search?: string | undefined;
  status?: ArticleStatus | undefined;
  authorId?: string | undefined;
  isBreaking?: boolean | undefined;
  isFeatured?: boolean | undefined;
  isTrending?: boolean | undefined;
  excludeId?: string | undefined;
  publishAfter?: string | undefined;
  sort?: "latest" | "views" | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}