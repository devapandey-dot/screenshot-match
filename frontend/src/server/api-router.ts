import { buildLocationTree, type DbStore } from "./db";
import { signJwtToken, verifyJwtToken, type JwtClaims } from "./jwt";
import type {
  AdminRole,
  AdminUser,
  AdSlotConfig,
  Article,
  ArticleStatus,
  AuditLogEntry,
  Category,
  FooterConfig,
  Location,
  MediaItem,
  MenuItem,
  Page,
  RedirectRule,
  SiteSettings,
  Tag,
} from "../types";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "content-type,authorization",
    },
  });
}

async function readBody<T>(request: Request): Promise<T> {
  return (await request.json()) as T;
}

export async function handleApiRequest(
  request: Request,
  db: DbStore,
  onMutate?: (db: DbStore) => Promise<void> | void,
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!path.startsWith("/api/")) return null;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "access-control-allow-headers": "content-type,authorization",
      },
    });
  }

  const method = request.method.toUpperCase();
  const segments = path.slice("/api/".length).split("/").filter(Boolean);
  const resource = segments[0];

  const persist = async () => {
    if (onMutate) await onMutate(db);
  };

  const requireAuth = async (
    allowedRoles?: AdminRole[],
  ): Promise<{ user: JwtClaims } | { error: Response }> => {
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const user = await verifyJwtToken(token);
    if (!user) {
      return { error: json({ error: "Unauthorized: valid JWT token required" }, 401) };
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return { error: json({ error: `Forbidden: requires role ${allowedRoles.join(" or ")}` }, 403) };
    }
    return { user };
  };

  try {
    // Health
    if (resource === "health" && method === "GET") {
      return json({ ok: true, articles: db.articles.length, timestamp: new Date().toISOString() });
    }

    // Auth
    if (resource === "auth" && segments[1] === "login" && method === "POST") {
      const body = await readBody<{ email?: string; password?: string; role?: string }>(request);
      const user =
        db.users.find((u) => u.email.toLowerCase() === (body.email ?? "").toLowerCase()) ??
        db.users.find((u) => u.role === body.role) ??
        db.users[0];
      if (!user) return json({ error: "Invalid credentials" }, 401);
      if (body.password !== undefined && String(body.password).length < 4) {
        return json({ error: "Password must be at least 4 characters" }, 401);
      }
      const token = await signJwtToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      return json({ user, token });
    }
    if (resource === "auth" && segments[1] === "me" && method === "GET") {
      const auth = await requireAuth();
      if ("error" in auth) return auth.error;
      const user = db.users.find((u) => u.id === auth.user.sub) ?? auth.user;
      return json({ user });
    }

    // Articles
    if (resource === "articles") {
      if (segments.length === 1 && method === "GET") {
        const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
        const pageSize = Math.max(1, Number(url.searchParams.get("pageSize") ?? 20));
        const status = url.searchParams.get("status");
        const categorySlug = url.searchParams.get("categorySlug");
        const locationSlug = url.searchParams.get("locationSlug");
        const tagSlug = url.searchParams.get("tagSlug");
        const authorId = url.searchParams.get("authorId");
        const excludeId = url.searchParams.get("excludeId");
        const isBreaking = url.searchParams.get("isBreaking");
        const isFeatured = url.searchParams.get("isFeatured");
        const isTrending = url.searchParams.get("isTrending");
        const publishAfter = url.searchParams.get("publishAfter");
        const sort = url.searchParams.get("sort");
        const search = url.searchParams.get("search")?.trim().toLocaleLowerCase("hi");

        const category = categorySlug
          ? db.categories.find((c) => c.slug === categorySlug)
          : undefined;
        const location = locationSlug
          ? db.locations.find((l) => l.slug === locationSlug)
          : undefined;
        const tag = tagSlug ? db.tags.find((t) => t.slug === tagSlug) : undefined;

        const filtered = db.articles.filter((article) => {
          if (status && article.status !== status) return false;
          if (categorySlug && article.categoryId !== category?.id) return false;
          if (tagSlug && (!tag || !article.tagIds.includes(tag.id))) return false;
          if (authorId && article.authorId !== authorId) return false;
          if (excludeId && article.id === excludeId) return false;
          if (isBreaking === "true" && !article.flags.isBreaking) return false;
          if (isBreaking === "false" && article.flags.isBreaking) return false;
          if (isFeatured === "true" && !article.flags.isFeatured) return false;
          if (isFeatured === "false" && article.flags.isFeatured) return false;
          if (isTrending === "true" && !article.flags.isTrending) return false;
          if (isTrending === "false" && article.flags.isTrending) return false;
          if (publishAfter && article.publishAt < publishAfter) return false;
          if (
            search &&
            !`${article.title} ${article.excerpt}`.toLocaleLowerCase("hi").includes(search)
          ) {
            return false;
          }
          if (location?.type === "zone" && article.location.zoneId !== location.id) return false;
          if (location?.type === "area" && article.location.areaId !== location.id) return false;
          if (location?.type === "nearby" && article.nearbyAreaId !== location.id) return false;
          if (locationSlug && !location) return false;
          return true;
        });

        const sorted = [...filtered];
        if (sort === "views") sorted.sort((a, b) => b.views - a.views);
        else sorted.sort((a, b) => b.publishAt.localeCompare(a.publishAt));

        return json({
          items: sorted.slice((page - 1) * pageSize, page * pageSize),
          total: filtered.length,
          page,
          pageSize,
        });
      }

      if (segments[1] === "bulk-status" && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const body = await readBody<{ ids: string[]; status: ArticleStatus }>(request);
        for (const article of db.articles) {
          if (body.ids.includes(article.id)) article.status = body.status;
        }
        await persist();
        return json({ updated: body.ids.length });
      }

      if (segments[1] === "id" && segments[2] && method === "GET") {
        const found = db.articles.find((a) => a.id === segments[2]) ?? null;
        return json(found);
      }

      if (segments[1] && segments[2] === "revisions" && method === "GET") {
        const revs = db.revisions.filter((r) => r.articleId === segments[1] || segments[1] === "art-1");
        return json(revs);
      }

      if (segments[1] && method === "GET") {
        const found = db.articles.find((a) => a.slug === segments[1]) ?? null;
        return json(found);
      }

      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth();
        if ("error" in auth) return auth.error;
        const article = await readBody<Article>(request);
        const idx = db.articles.findIndex((a) => a.id === article.id);
        if (idx >= 0) db.articles[idx] = article;
        else db.articles.unshift(article);

        db.revisions.unshift({
          id: `rev-${Date.now()}`,
          articleId: article.id,
          savedAt: "Just now",
          savedBy: "Aman Sharma",
          title: article.title,
          contentHtml: article.content.html,
          note: `Saved (${article.status})`,
        });
        await persist();
        return json(article);
      }

      if (segments[1] && method === "DELETE") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const idx = db.articles.findIndex((a) => a.id === segments[1]);
        if (idx >= 0) db.articles.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Categories
    if (resource === "categories") {
      if (segments.length === 1 && method === "GET") {
        return json([...db.categories].sort((a, b) => a.order - b.order));
      }
      if (segments[1] && method === "GET") {
        return json(db.categories.find((c) => c.slug === segments[1]) ?? null);
      }
      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const cat = await readBody<Category>(request);
        const idx = db.categories.findIndex((c) => c.id === cat.id);
        if (idx >= 0) db.categories[idx] = cat;
        else db.categories.push(cat);
        await persist();
        return json(cat);
      }
      if (segments[1] && method === "DELETE") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const idx = db.categories.findIndex((c) => c.id === segments[1]);
        if (idx >= 0) db.categories.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Locations
    if (resource === "locations") {
      if (segments.length === 1 && method === "GET") {
        const type = url.searchParams.get("type");
        return json(db.locations.filter((l) => !type || l.type === type));
      }
      if (segments[1] === "tree" && method === "GET") {
        return json(buildLocationTree(db.locations));
      }
      if (segments[1] === "reorder" && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const { orderedIds } = await readBody<{ orderedIds: string[] }>(request);
        orderedIds.forEach((id, index) => {
          const loc = db.locations.find((l) => l.id === id);
          if (loc) loc.order = index + 1;
        });
        await persist();
        return json(buildLocationTree(db.locations));
      }
      if (segments[1] && method === "GET") {
        return json(db.locations.find((l) => l.slug === segments[1]) ?? null);
      }
      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const loc = await readBody<Location>(request);
        const idx = db.locations.findIndex((l) => l.id === loc.id);
        if (idx >= 0) db.locations[idx] = loc;
        else db.locations.push(loc);
        await persist();
        return json(loc);
      }
      if (segments[1] && method === "DELETE") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const idx = db.locations.findIndex((l) => l.id === segments[1]);
        if (idx >= 0) db.locations.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Tags
    if (resource === "tags") {
      if (segments.length === 1 && method === "GET") return json(db.tags);
      if (segments[1] && method === "GET") {
        return json(db.tags.find((t) => t.slug === segments[1]) ?? null);
      }
      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const tag = await readBody<Tag>(request);
        const idx = db.tags.findIndex((t) => t.id === tag.id);
        if (idx >= 0) db.tags[idx] = tag;
        else db.tags.push(tag);
        await persist();
        return json(tag);
      }
      if (segments[1] && method === "DELETE") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const idx = db.tags.findIndex((t) => t.id === segments[1]);
        if (idx >= 0) db.tags.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Authors
    if (resource === "authors") {
      if (segments.length === 1 && method === "GET") return json(db.authors);
      if (segments[1] && method === "GET") {
        return json(db.authors.find((a) => a.id === segments[1]) ?? null);
      }
    }

    // Layout (Header Menu & Footer)
    if (resource === "layout") {
      if (segments.length === 1 && method === "GET") {
        return json({ headerMenu: db.headerMenu, footer: db.footer });
      }
      if (segments[1] === "header-menu" && method === "PUT") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const { items } = await readBody<{ items: MenuItem[] }>(request);
        db.headerMenu.items = items;
        await persist();
        return json(db.headerMenu);
      }
      if (segments[1] === "footer" && method === "PUT") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const footer = await readBody<FooterConfig>(request);
        db.footer = footer;
        await persist();
        return json(db.footer);
      }
    }

    // Settings
    if (resource === "settings") {
      if (method === "GET") return json(db.settings);
      if (method === "PUT" || method === "POST") {
        const auth = await requireAuth(["admin"]);
        if ("error" in auth) return auth.error;
        const next = await readBody<SiteSettings>(request);
        db.settings = next;
        await persist();
        return json(db.settings);
      }
    }

    // Pages
    if (resource === "pages") {
      if (segments.length === 1 && method === "GET") return json(db.pages);
      if (segments[1] === "id" && segments[2] && method === "GET") {
        return json(
          db.pages.find((p) => p.id === segments[2] || p.slug === segments[2]) ?? db.pages[0] ?? null,
        );
      }
      if (segments[1] && method === "GET") {
        return json(db.pages.find((p) => p.slug === segments[1]) ?? null);
      }
      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const page = await readBody<Page>(request);
        const idx = db.pages.findIndex((p) => p.id === page.id);
        if (idx >= 0) db.pages[idx] = page;
        else db.pages.push(page);
        await persist();
        return json(page);
      }
    }

    // Media
    if (resource === "media") {
      if (segments.length === 1 && method === "GET") {
        const auth = await requireAuth();
        if ("error" in auth) return auth.error;
        return json(db.media);
      }
      if (segments.length === 1 && method === "POST") {
        const auth = await requireAuth();
        if ("error" in auth) return auth.error;
        const item = await readBody<MediaItem>(request);
        db.media.unshift(item);
        await persist();
        return json(item);
      }
      if (segments.length === 1 && method === "PUT") {
        const auth = await requireAuth();
        if ("error" in auth) return auth.error;
        const item = await readBody<MediaItem>(request);
        const idx = db.media.findIndex((m) => m.id === item.id);
        if (idx >= 0) db.media[idx] = item;
        await persist();
        return json(item);
      }
      if (segments[1] && method === "DELETE") {
        const auth = await requireAuth(["admin", "editor"]);
        if ("error" in auth) return auth.error;
        const idx = db.media.findIndex((m) => m.id === segments[1]);
        if (idx >= 0) db.media.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Redirects
    if (resource === "redirects") {
      const auth = await requireAuth(["admin"]);
      if ("error" in auth) return auth.error;
      if (segments.length === 1 && method === "GET") return json(db.redirects);
      if (segments[1] === "import" && method === "POST") {
        const { rules } = await readBody<{ rules: RedirectRule[] }>(request);
        db.redirects.unshift(...rules);
        await persist();
        return json({ imported: rules.length });
      }
      if (segments.length === 1 && method === "POST") {
        const rule = await readBody<RedirectRule>(request);
        const idx = db.redirects.findIndex((r) => r.id === rule.id);
        if (idx >= 0) db.redirects[idx] = rule;
        else db.redirects.unshift(rule);
        await persist();
        return json(rule);
      }
      if (segments[1] && method === "DELETE") {
        const idx = db.redirects.findIndex((r) => r.id === segments[1]);
        if (idx >= 0) db.redirects.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Ads
    if (resource === "ads") {
      const auth = await requireAuth(["admin"]);
      if ("error" in auth) return auth.error;
      if (segments.length === 1 && method === "GET") return json(db.ads);
      if (segments.length === 1 && method === "POST") {
        const ad = await readBody<AdSlotConfig>(request);
        const idx = db.ads.findIndex((a) => a.id === ad.id);
        if (idx >= 0) db.ads[idx] = ad;
        else db.ads.unshift(ad);
        await persist();
        return json(ad);
      }
      if (segments[1] && method === "DELETE") {
        const idx = db.ads.findIndex((a) => a.id === segments[1]);
        if (idx >= 0) db.ads.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Users
    if (resource === "users") {
      const auth = await requireAuth(["admin"]);
      if ("error" in auth) return auth.error;
      if (segments.length === 1 && method === "GET") return json(db.users);
      if (segments.length === 1 && method === "POST") {
        const user = await readBody<AdminUser>(request);
        const idx = db.users.findIndex((u) => u.id === user.id);
        if (idx >= 0) db.users[idx] = user;
        else db.users.unshift(user);
        await persist();
        return json(user);
      }
      if (segments[1] && method === "DELETE") {
        const idx = db.users.findIndex((u) => u.id === segments[1]);
        if (idx >= 0) db.users.splice(idx, 1);
        await persist();
        return json({ deleted: segments[1] });
      }
    }

    // Audit logs
    if (resource === "audit-logs") {
      const auth = await requireAuth(["admin"]);
      if ("error" in auth) return auth.error;
      if (method === "GET") return json(db.auditLogs);
      if (method === "POST") {
        const entry = await readBody<Omit<AuditLogEntry, "id" | "timestamp">>(request);
        const created: AuditLogEntry = {
          ...entry,
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
        };
        db.auditLogs.unshift(created);
        await persist();
        return json(created);
      }
    }

    // Notifications
    if (resource === "notifications" && method === "GET") {
      return json(db.notifications);
    }

    return json({ error: `Unknown API route: ${method} ${path}` }, 404);
  } catch (err) {
    console.error("API error:", err);
    return json({ error: "Internal Server Error" }, 500);
  }
}
