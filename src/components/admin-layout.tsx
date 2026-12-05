import { Link, useMatchRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  FileText,
  FolderTree,
  Images,
  Layout,
  ListTree,
  LogOut,
  MapPin,
  Megaphone,
  PanelsTopLeft,
  Settings,
  Tags,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const navSections: Array<{
  title: string;
  items: Array<{ to: string; label: string; icon: typeof FileText }>;
}> = [
  {
    title: "संचालन",
    items: [
      { to: "/admin/dashboard", label: "डैशबोर्ड", icon: Layout },
      { to: "/admin/articles", label: "आलेख", icon: FileText },
      { to: "/admin/pages", label: "पेज", icon: PanelsTopLeft },
      { to: "/admin/media", label: "मीडिया", icon: Images },
    ],
  },
  {
    title: "संरचना",
    items: [
      { to: "/admin/categories", label: "श्रेणियां", icon: FolderTree },
      { to: "/admin/locations", label: "क्षेत्र", icon: MapPin },
      { to: "/admin/tags", label: "टैग", icon: Tags },
      { to: "/admin/menus", label: "मेनू", icon: ListTree },
      { to: "/admin/footer", label: "फुटर", icon: PanelsTopLeft },
      { to: "/admin/redirects", label: "रीडायरेक्ट", icon: ListTree },
    ],
  },
  {
    title: "प्रबंधन",
    items: [
      { to: "/admin/users", label: "उपयोगकर्ता", icon: Users },
      { to: "/admin/ads", label: "विज्ञापन", icon: Megaphone },
      { to: "/admin/settings", label: "सेटिंग्स", icon: Settings },
      { to: "/admin/audit-log", label: "ऑडिट लॉग", icon: ListTree },
    ],
  },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const matchRoute = useMatchRoute();
  return (
    <div className="flex min-h-screen bg-news-bg">
      <aside className="hidden w-60 shrink-0 flex-col border-e border-news-line bg-news-surface md:flex">
        <div className="flex h-16 items-center border-b border-news-line px-4">
          <Logo />
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {navSections.map((section) => (
            <div key={section.title} className="mb-4">
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-news-muted">
                {section.title}
              </p>
              {section.items.map((item) => {
                const isActive = matchRoute({ to: item.to }, true) === true;
                return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "mb-0.5 flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-brand-soft text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-news-line p-3">
          <button className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
            <LogOut className="h-4 w-4" />
            लॉग आउट
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-news-line bg-news-surface px-4 md:hidden">
          <Logo compact />
        </header>
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
