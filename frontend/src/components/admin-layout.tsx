import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useMatchRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  FileText,
  FolderTree,
  GitFork,
  History,
  Images,
  LayoutDashboard,
  ListTree,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  PanelsTopLeft,
  PanelBottom,
  Search,
  Settings,
  Sun,
  Tags,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { useArticles, useCategories, useLocations, useNotifications, usePages } from "@/hooks/use-api";
import type { AdminRole } from "@/types";

interface NavItemDef {
  to: string;
  label: string;
  icon: typeof FileText;
  roles: AdminRole[];
}

const navSections: Array<{ title: string; items: NavItemDef[] }> = [
  {
    title: "Workspace",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "editor", "reporter"] },
      { to: "/admin/articles", label: "Articles", icon: FileText, roles: ["admin", "editor", "reporter"] },
      { to: "/admin/pages", label: "Pages", icon: PanelsTopLeft, roles: ["admin", "editor"] },
      { to: "/admin/media", label: "Media", icon: Images, roles: ["admin", "editor", "reporter"] },
    ],
  },
  {
    title: "Content & Structure",
    items: [
      { to: "/admin/categories", label: "Categories", icon: FolderTree, roles: ["admin", "editor"] },
      { to: "/admin/locations", label: "Locations", icon: MapPin, roles: ["admin", "editor"] },
      { to: "/admin/tags", label: "Tags", icon: Tags, roles: ["admin", "editor"] },
      { to: "/admin/menus", label: "Menus", icon: ListTree, roles: ["admin", "editor"] },
      { to: "/admin/footer", label: "Footer", icon: PanelBottom, roles: ["admin", "editor"] },
      { to: "/admin/redirects", label: "Redirects", icon: GitFork, roles: ["admin"] },
    ],
  },
  {
    title: "Operations",
    items: [
      { to: "/admin/ads", label: "Ads", icon: Megaphone, roles: ["admin"] },
      { to: "/admin/users", label: "Users", icon: Users, roles: ["admin"] },
      { to: "/admin/settings", label: "Settings", icon: Settings, roles: ["admin"] },
      { to: "/admin/audit-log", label: "Audit log", icon: History, roles: ["admin"] },
    ],
  },
];

function roleDashboardPath(role: AdminRole): "/admin/dashboard" | "/editor/dashboard" | "/reporter/dashboard" {
  if (role === "editor") return "/editor/dashboard";
  if (role === "reporter") return "/reporter/dashboard";
  return "/admin/dashboard";
}

function Sidebar({
  collapsed,
  onCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onCollapse: () => void;
  onNavigate?: () => void;
}) {
  const matchRoute = useMatchRoute();
  const { role } = useAdminAuth();
  const dashboardPath = roleDashboardPath(role);

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200",
        collapsed ? "w-[76px]" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-sidebar-border",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <Link to="/" onClick={onNavigate} aria-label="Go to homepage" className="min-w-0">
          {collapsed ? <Logo compact /> : <Logo size="sm" />}
        </Link>
        <button
          onClick={onCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:block"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <div className={cn("border-b border-sidebar-border px-3 py-3", collapsed && "px-2")}>
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2",
            collapsed && "justify-center px-0",
          )}
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_8px_var(--brand)]" />
          {!collapsed && (
            <>
              <span className="truncate text-xs font-bold text-foreground">Newsroom CMS</span>
              <span className="ms-auto rounded bg-primary px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                {role}
              </span>
            </>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map((section) => {
          const visibleItems = section.items.filter((item) => item.roles.includes(role));
          if (!visibleItems.length) return null;
          return (
            <div key={section.title} className="mb-5">
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {section.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const targetTo = item.to === "/admin/dashboard" ? dashboardPath : item.to;
                const active = Boolean(matchRoute({ to: targetTo, fuzzy: true }));
                return (
                  <Link
                    key={item.to}
                    to={targetTo as "/admin/dashboard"}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-primary text-white shadow-md shadow-red-950/20"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-[17px] w-[17px] shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className={cn("border-t border-sidebar-border p-3", collapsed && "p-2")}>
        <Link
          to="/"
          onClick={onNavigate}
          title={collapsed ? "View website" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "View live site"}
        </Link>
      </div>
    </aside>
  );
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const articles = useArticles({ pageSize: 30 });
  const pages = usePages();
  const categories = useCategories();
  const locations = useLocations();
  const { role } = useAdminAuth();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const navHits = navSections
      .flatMap((s) => s.items)
      .filter((i) => i.roles.includes(role) && (!q || i.label.toLowerCase().includes(q)))
      .slice(0, 4)
      .map((i) => ({ id: i.to, group: "Navigation", label: i.label, to: i.to }));

    const articleHits = (articles.data ?? [])
      .filter((a) => !q || a.title.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q))
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        group: "Articles",
        label: a.title,
        to: `/admin/articles/${a.id}/edit`,
      }));

    const pageHits = (pages.data ?? [])
      .filter((p) => !q || p.title.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        group: "Pages",
        label: p.title,
        to: `/admin/pages/${p.id}/edit`,
      }));

    const catHits = (categories.data ?? [])
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q))
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        group: "Categories",
        label: `${c.name} (/${c.slug})`,
        to: "/admin/categories",
      }));

    const locHits = (locations.data ?? [])
      .filter((l) => !q || l.name.toLowerCase().includes(q) || l.slug.toLowerCase().includes(q))
      .slice(0, 3)
      .map((l) => ({
        id: l.id,
        group: "Locations",
        label: `${l.name} (${l.type})`,
        to: "/admin/locations",
      }));

    return [...navHits, ...articleHits, ...pageHits, ...catHits, ...locHits];
  }, [query, articles.data, pages.data, categories.data, locations.data, role]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[10vh] backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-primary" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, pages, categories, locations, or screens..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button onClick={onClose} className="rounded p-1 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No matching results found.</p>
          ) : (
            results.map((item) => (
              <button
                key={`${item.group}-${item.id}`}
                type="button"
                onClick={() => {
                  onClose();
                  navigate({ to: item.to as "/" });
                }}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary/10"
              >
                <div className="min-w-0">
                  <span className="me-2 rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase text-muted-foreground">
                    {item.group}
                  </span>
                  <span className="truncate font-medium text-foreground">{item.label}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Topbar({
  onMenu,
  dark,
  onTheme,
}: {
  onMenu: () => void;
  dark: boolean;
  onTheme: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const { user, role, logout } = useAdminAuth();
  const notifications = useNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const unreadCount = (notifications.data ?? []).filter((n) => n.unread).length;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur md:px-6">
        <button
          onClick={onMenu}
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          onClick={() => setSearchOpen(true)}
          className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-lg border border-border bg-background px-3 text-left text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground md:max-w-md"
        >
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">Search articles, pages, locations...</span>
          <kbd className="ms-auto hidden shrink-0 items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:flex">
            <Command className="h-3 w-3" />K
          </kbd>
        </button>

        <div className="ms-auto flex items-center gap-1.5">
          <button
            onClick={onTheme}
            aria-label="Toggle theme"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Notifications dropdown */}
          <div className="relative">
            <button
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen((v) => !v);
                setUserOpen(false);
              }}
              className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-border bg-card p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-bold text-foreground">Notifications</span>
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {unreadCount} new
                  </span>
                </div>
                <div className="space-y-2">
                  {(notifications.data ?? []).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        if (n.href) navigate({ to: n.href as "/" });
                      }}
                      className="block w-full rounded-lg p-2 text-left transition-colors hover:bg-muted"
                    >
                      <p className="text-xs font-semibold text-foreground">{n.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{n.description}</p>
                      <p className="mt-1 text-[10px] text-primary">{n.time}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="ms-1 hidden h-7 w-px bg-border sm:block" />

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => {
                setUserOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-sm">
                {user.initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold text-foreground">{user.name}</span>
                <span className="block text-[10px] font-bold uppercase text-primary">{role}</span>
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            </button>

            {userOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-xl">
                <div className="border-b border-border px-2 py-2">
                  <p className="text-xs font-bold text-foreground">{user.name}</p>
                  <p className="text-[11px] text-muted-foreground">{user.email}</p>
                  <span className="mt-1 inline-block rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                    {role}
                  </span>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserOpen(false);
                      logout();
                      navigate({ to: "/admin/login" });
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { isAuthenticated, authReady } = useAdminAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem("jb-admin-theme") !== "light";
  });

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      navigate({ to: "/admin/login" });
    }
  }, [authReady, isAuthenticated, navigate]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem("jb-admin-theme", dark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  if (!authReady || !isAuthenticated) {
    return (
      <div className="dark flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking newsroom authentication...
      </div>
    );
  }

  return (
    <div
      className={cn(
        "admin-shell min-h-screen bg-background text-foreground",
        dark ? "dark" : "",
      )}
      data-admin-theme={dark ? "dark" : "light"}
    >
      <div className="flex min-h-screen">
        <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0">
          <Sidebar collapsed={collapsed} onCollapse={() => setCollapsed((value) => !value)} />
        </div>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
            <div className="relative flex h-full">
              <Sidebar
                collapsed={false}
                onCollapse={() => setMobileOpen(false)}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            onMenu={() => setMobileOpen(true)}
            dark={dark}
            onTheme={() => setDark((value) => !value)}
          />
          <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
