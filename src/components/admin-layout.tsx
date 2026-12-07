import { useEffect, useState, type ReactNode } from "react";
import { Link, useMatchRoute } from "@tanstack/react-router";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Command,
  FileText,
  FolderTree,
  Images,
  LayoutDashboard,
  ListTree,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  PanelsTopLeft,
  Search,
  Settings,
  Sun,
  Tags,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { AdminButton, AdminInput } from "@/components/admin-ui";

const navSections: Array<{
  title: string;
  items: Array<{ to: string; label: string; icon: typeof FileText }>;
}> = [
  {
    title: "Workspace",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/articles", label: "Articles", icon: FileText },
      { to: "/admin/pages", label: "Pages", icon: PanelsTopLeft },
      { to: "/admin/media", label: "Media library", icon: Images },
    ],
  },
  {
    title: "Content",
    items: [
      { to: "/admin/categories", label: "Categories", icon: FolderTree },
      { to: "/admin/locations", label: "Locations", icon: MapPin },
      { to: "/admin/tags", label: "Tags", icon: Tags },
      { to: "/admin/menus", label: "Menus", icon: ListTree },
      { to: "/admin/footer", label: "Footer", icon: PanelsTopLeft },
      { to: "/admin/redirects", label: "Redirects", icon: ListTree },
    ],
  },
  {
    title: "Operations",
    items: [
      { to: "/admin/ads", label: "Ads", icon: Megaphone },
      { to: "/admin/users", label: "Users", icon: Users },
      { to: "/admin/settings", label: "Settings", icon: Settings },
      { to: "/admin/audit-log", label: "Audit log", icon: ListTree },
    ],
  },
];

function Sidebar({ collapsed, onCollapse, onNavigate }: { collapsed: boolean; onCollapse: () => void; onNavigate?: () => void }) {
  const matchRoute = useMatchRoute();
  return (
    <aside className={cn("flex shrink-0 flex-col border-r border-white/10 bg-[#111114] transition-all duration-200", collapsed ? "w-[76px]" : "w-64")}>
      <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "justify-between px-4")}>
        <Link to="/admin/dashboard" onClick={onNavigate} className="min-w-0">
          {collapsed ? <Logo compact /> : <Logo />}
        </Link>
        <button onClick={onCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden rounded-md p-1.5 text-slate-500 hover:bg-white/10 hover:text-white lg:block">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
      <div className={cn("border-b border-white/10 px-3 py-3", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-2 rounded-lg bg-red-950/30 px-3 py-2", collapsed && "justify-center px-0")}>
          <span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_8px_#f04444]" />
          {!collapsed && <><span className="text-xs font-bold text-red-200">Admin workspace</span><span className="ms-auto rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-300">Admin</span></>}
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map((section) => (
          <div key={section.title} className="mb-5">
            {!collapsed && <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">{section.title}</p>}
            {section.items.map((item) => {
              const active = Boolean(matchRoute({ to: item.to }));
              return (
                <Link key={item.to} to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined} className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", collapsed && "justify-center px-0", active ? "bg-primary text-white shadow-lg shadow-red-950/20" : "text-slate-400 hover:bg-white/[0.06] hover:text-white")}>
                  <item.icon className="h-[17px] w-[17px] shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className={cn("border-t border-white/10 p-3", collapsed && "p-2")}>
        <Link to="/" onClick={onNavigate} title={collapsed ? "View website" : undefined} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-white/[0.06] hover:text-white", collapsed && "justify-center px-0")}>
          <LogOut className="h-4 w-4" />
          {!collapsed && "View website"}
        </Link>
      </div>
    </aside>
  );
}

function Topbar({ onMenu, dark, onTheme }: { onMenu: () => void; dark: boolean; onTheme: () => void }) {
  const [searchOpen, setSearchOpen] = useState(false);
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

  return (
    <>
      <header className="flex h-16 items-center gap-3 border-b border-white/10 bg-[#111114]/95 px-4 backdrop-blur md:px-6">
        <button onClick={onMenu} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
        <button onClick={() => setSearchOpen(true)} className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-left text-sm text-slate-500 hover:border-white/20 hover:text-slate-300 md:max-w-md">
          <Search className="h-4 w-4 shrink-0" /><span className="truncate">Search articles, pages and settings...</span><kbd className="ms-auto hidden shrink-0 items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500 sm:flex"><Command className="h-3 w-3" />K</kbd>
        </button>
        <div className="ms-auto flex items-center gap-1">
          <button onClick={onTheme} aria-label="Toggle theme" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <button aria-label="Notifications" className="relative rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><Bell className="h-4 w-4" /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" /></button>
          <div className="ms-2 hidden h-8 w-px bg-white/10 sm:block" />
          <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/[0.06]"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">A</span><span className="hidden text-left sm:block"><span className="block text-xs font-semibold text-white">Aman Sharma</span><span className="block text-[10px] text-slate-500">Administrator</span></span></button>
        </div>
      </header>
      {searchOpen && <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh]" onClick={() => setSearchOpen(false)}><div className="w-full max-w-xl rounded-xl border border-white/10 bg-[#1b1b20] p-4 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-center gap-3 border-b border-white/10 pb-3"><Search className="h-5 w-5 text-slate-500" /><input autoFocus placeholder="Type to search..." className="flex-1 bg-transparent text-white outline-none placeholder:text-slate-600" /><button onClick={() => setSearchOpen(false)}><X className="h-4 w-4 text-slate-500" /></button></div><p className="py-8 text-center text-sm text-slate-500">Search across your newsroom</p></div></div>}
    </>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(true);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  return (
    <div className="admin-shell dark min-h-screen bg-[#0e0e10] text-white" data-admin-theme={dark ? "dark" : "light"}>
      <div className="flex min-h-screen">
        <div className="hidden lg:flex"><Sidebar collapsed={collapsed} onCollapse={() => setCollapsed((value) => !value)} /></div>
        {mobileOpen && <div className="fixed inset-0 z-40 flex lg:hidden"><div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} /><div className="relative flex h-full"><Sidebar collapsed={false} onCollapse={() => setMobileOpen(false)} onNavigate={() => setMobileOpen(false)} /></div></div>}
        <div className="flex min-w-0 flex-1 flex-col"><Topbar onMenu={() => setMobileOpen(true)} dark={dark} onTheme={() => setDark((value) => !value)} /><main className="flex-1 overflow-x-hidden p-4 md:p-6">{children}</main></div>
      </div>
    </div>
  );
}

export { AdminButton, AdminInput };
