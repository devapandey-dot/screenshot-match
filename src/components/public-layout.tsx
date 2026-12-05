import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { mockHeaderMenu } from "@/mocks/site";
import type { MenuItem } from "@/types";

function itemHref(item: MenuItem): string {
  if (item.type === "custom-link" && item.url) return item.url;
  if (item.type === "category" && item.refId === "cat-trending") return "/trending";
  if (item.type === "category" && item.refId === "cat-crime") return "/apradh";
  if (item.type === "category" && item.refId === "cat-sports") return "/khel";
  if (item.type === "location-mega") return "/jabalpur";
  return "/";
}

function HeaderLink({ item }: { item: MenuItem }) {
  return (
    <Link
      to={itemHref(item)}
      className="whitespace-nowrap px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
    >
      {item.label}
    </Link>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-news-bg">
      <header className="sticky top-0 z-40 border-b border-news-line bg-news-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
          <Link to="/" aria-label="जबलपुर ब्रेकिंग होम">
            <Logo />
          </Link>
          <nav className="ms-4 hidden flex-1 items-center md:flex">
            {mockHeaderMenu.items.filter((item) => item.isActive).map((item) => (
              <HeaderLink key={item.id} item={item} />
            ))}
          </nav>
          <Link
            to="/search"
            aria-label="खोजें"
            className="ms-auto inline-flex h-9 w-9 items-center justify-center rounded-md border border-news-line text-foreground transition-colors hover:bg-brand-soft"
          >
            <Search className="h-4 w-4" />
          </Link>
        </div>
        <div aria-hidden="true" className="h-0.5 bg-primary" />
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="border-t border-news-line bg-news-surface">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Logo />
          <p className="mt-3 max-w-md text-sm text-news-muted">
            जबलपुर शहर और आसपास की स्थानीय खबरें।
          </p>
          <p className="mt-6 text-xs text-news-muted">© जबलपुर ब्रेकिंग</p>
        </div>
      </footer>
    </div>
  );
}
