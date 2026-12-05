import type { FooterConfig, Menu, Page, SEOFields, SiteSettings } from "@/types";

const defaultPreview = {
  title: "जबलपुर ब्रेकिंग",
  description: "जबलपुर शहर और आसपास की स्थानीय खबरें।",
  image: "",
};

const defaultSEO: SEOFields = {
  focusKeyword: "जबलपुर खबर",
  metaTitle: "जबलपुर ब्रेकिंग | स्थानीय खबरें",
  metaDescription: "जबलपुर शहर और आसपास की स्थानीय खबरें।",
  canonicalUrl: null,
  includeInSitemap: true,
  noindex: false,
  nofollow: false,
  showTOC: false,
  og: defaultPreview,
  twitter: defaultPreview,
};

export const mockHeaderMenu: Menu = {
  id: "menu-header",
  placement: "header",
  items: [
    { id: "nav-trending", label: "ट्रेंडिंग", type: "category", refId: "cat-trending", url: null, order: 1, isActive: true, openInNewTab: false, children: [] },
    { id: "nav-crime", label: "अपराध", type: "category", refId: "cat-crime", url: null, order: 2, isActive: true, openInNewTab: false, children: [] },
    { id: "nav-sports", label: "खेल", type: "category", refId: "cat-sports", url: null, order: 3, isActive: true, openInNewTab: false, children: [] },
    { id: "nav-jabalpur", label: "जबलपुर", type: "location-mega", refId: "jabalpur", url: null, order: 4, isActive: true, openInNewTab: false, children: [] },
  ],
};

const footerConfig: FooterConfig = {
  aboutText: "जबलपुर शहर और आसपास की स्थानीय खबरें।",
  columns: [
    {
      title: "खबरें",
      links: [
        { id: "footer-trending", label: "ट्रेंडिंग", type: "category", refId: "cat-trending", url: null, order: 1, isActive: true, openInNewTab: false, children: [] },
        { id: "footer-crime", label: "अपराध", type: "category", refId: "cat-crime", url: null, order: 2, isActive: true, openInNewTab: false, children: [] },
      ],
    },
    {
      title: "जबलपुर",
      links: [
        { id: "footer-city", label: "शहर की खबरें", type: "custom-link", refId: null, url: "/jabalpur", order: 1, isActive: true, openInNewTab: false, children: [] },
        { id: "footer-videos", label: "वीडियो", type: "custom-link", refId: null, url: "/videos", order: 2, isActive: true, openInNewTab: false, children: [] },
      ],
    },
  ],
  social: { facebook: null, instagram: null, youtube: null, x: null },
  contact: { phone: null, email: null },
  copyright: "© जबलपुर ब्रेकिंग",
};

export const mockLayout = {
  headerMenu: mockHeaderMenu,
  footer: footerConfig,
};

export const mockSiteSettings: SiteSettings = {
  siteName: "जबलपुर ब्रेकिंग",
  logo: null,
  favicon: null,
  theme: {
    primary: "#D10000",
    primaryDark: "#8F0000",
    primarySoft: "#FDECEC",
    ink: "#111111",
    muted: "#6B6B6B",
    line: "#E5E5E5",
    surface: "#FFFFFF",
    background: "#F6F6F6",
    darkBackground: "#0E0E10",
    darkCard: "#17171A",
  },
  social: footerConfig.social,
  defaultSEO,
};

function makePage(title: string, slug: string, description: string): Page {
  const preview = { title, description, image: "" };
  return {
    id: `page-${slug}`,
    title,
    slug,
    status: "published",
    blocks: [],
    seo: {
      ...defaultSEO,
      metaTitle: `${title} | जबलपुर ब्रेकिंग`,
      metaDescription: description,
      og: preview,
      twitter: preview,
    },
  };
}

export const mockPages: Page[] = [
  makePage("हमारे बारे में", "about", "जबलपुर ब्रेकिंग के बारे में जानकारी।"),
  makePage("संपर्क", "contact", "जबलपुर ब्रेकिंग से संपर्क करने की जानकारी।"),
  makePage("गोपनीयता नीति", "privacy-policy", "पाठकों की गोपनीयता से जुड़ी जानकारी।"),
];