import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Menu as MenuIcon, Moon, Search, Sun, X, Radio } from "lucide-react";
import { Logo } from "@/components/logo";
import { useLayout, useLocationTree, useArticles } from "@/hooks/use-api";
import { useTheme } from "@/hooks/use-theme";
import { todayInHindi } from "@/lib/format";
import type { LocationTreeNode, MenuItem } from "@/types";

function itemHref(item: MenuItem): string {
  if (item.type === "custom-link" && item.url) return item.url;
  if (item.type === "category") return `/${item.label === "ट्रेंडिंग" ? "trending" : item.label === "अपराध" ? "apradh" : item.label === "खेल" ? "khel" : item.label}`;
  if (item.type === "location-mega") return "/jabalpur";
  return "/";
}

function MegaDropdown({ onClose }: { onClose: () => void }) {
  const tree = useLocationTree();
  const zones = tree.data?.filter((node) => node.type === "zone") ?? [];
  const nearby = tree.data?.filter((node) => node.type === "nearby") ?? [];

  return (
    <div className="absolute left-0 top-full z-50 hidden w-[720px] rounded-b border border-t-2 border-t-primary border-news-line bg-news-surface p-6 shadow-lg md:block">
      <div className="flex gap-6">
        <div className="w-44 shrink-0">
          <h3 className="mb-3 border-b-2 border-primary pb-1 font-display text-sm font-bold text-foreground">
            नजदीकी क्षेत्र
          </h3>
          <ul className="space-y-1.5">
            {nearby.map((node) => (
              <li key={node.id}>
                <Link
                  to="/nearby/$slug"
                  params={{ slug: node.slug }}
                  onClick={onClose}
                  className="text-sm text-news-muted transition-colors hover:text-primary"
                >
                  {node.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-1">
          <h3 className="mb-3 border-b-2 border-primary pb-1 font-display text-sm font-bold text-foreground">
            जबलपुर
          </h3>
          <div className="grid grid-cols-5 gap-4">
            {zones.map((zone) => (
              <ZoneColumn key={zone.id} zone={zone} onNavigate={onClose} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ZoneColumn({ zone, onNavigate }: { zone: LocationTreeNode; onNavigate: () => void }) {
  return (
    <div>
      <Link
        to="/jabalpur/$zone"
        params={{ zone: zone.slug }}
        onClick={onNavigate}
        className="mb-2 block text-xs font-bold uppercase tracking-wide text-foreground hover:text-primary"
      >
        {zone.name.replace("जबलपुर ", "")}
      </Link>
      <ul className="space-y-1">
        {zone.children.map((area) => (
          <li key={area.id}>
            <Link
              to="/jabalpur/$zone/$area"
              params={{ zone: zone.slug, area: area.slug }}
              onClick={onNavigate}
              className="text-xs text-news-muted transition-colors hover:text-primary"
            >
              {area.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavItem({ item, onMobileNavigate }: { item: MenuItem; onMobileNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const isMega = item.type === "location-mega";

  const enter = () => {
    if (!isMega) return;
    window.clearTimeout(timerRef.current);
    setOpen(true);
  };
  const leave = () => {
    if (!isMega) return;
    timerRef.current = window.setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  if (isMega) {
    return (
      <div className="relative hidden md:block" onMouseEnter={enter} onMouseLeave={leave}>
        <button
          className="flex items-center gap-1 px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          aria-expanded={open}
        >
          जबलपुर समाचार <ChevronDown className="h-3.5 w-3.5" />
        </button>
        {open && <MegaDropdown onClose={() => setOpen(false)} />}
      </div>
    );
  }

  return (
    <Link
      to={itemHref(item)}
      onClick={onMobileNavigate}
      className="relative px-3 py-2 text-sm font-semibold text-foreground transition-colors after:absolute after:bottom-0 after:left-3 after:hidden after:h-0.5 after:w-6 after:bg-primary hover:text-primary md:px-3"
    >
      {item.label}
    </Link>
  );
}

function MobileMegaAccordion() {
  const tree = useLocationTree();
  const [openZone, setOpenZone] = useState<string | null>(null);
  const zones = tree.data?.filter((node) => node.type === "zone") ?? [];
  const nearby = tree.data?.filter((node) => node.type === "nearby") ?? [];

  return (
    <div className="space-y-2">
      <details className="rounded border border-news-line">
        <summary className="cursor-pointer px-3 py-2 text-sm font-bold text-foreground">
          जबलपुर समाचार
        </summary>
        <div className="space-y-2 p-3 pt-0">
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-primary">नजदीकी क्षेत्र</p>
            <ul className="grid grid-cols-2 gap-1">
              {nearby.map((node) => (
                <li key={node.id}>
                  <Link to="/nearby/$slug" params={{ slug: node.slug }} className="block py-1 text-sm text-news-muted">
                    {node.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {zones.map((zone) => (
            <div key={zone.id} className="rounded border border-news-line">
              <button
                className="flex w-full items-center justify-between px-3 py-2 text-sm font-bold text-foreground"
                onClick={() => setOpenZone(openZone === zone.id ? null : zone.id)}
              >
                {zone.name}
                <ChevronDown className={`h-4 w-4 transition-transform ${openZone === zone.id ? "rotate-180" : ""}`} />
              </button>
              {openZone === zone.id && (
                <ul className="grid grid-cols-2 gap-1 border-t border-news-line p-2">
                  {zone.children.map((area) => (
                    <li key={area.id}>
                      <Link
                        to="/jabalpur/$zone/$area"
                        params={{ zone: zone.slug, area: area.slug }}
                        className="block py-1 text-xs text-news-muted"
                      >
                        {area.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

function BreakingTicker() {
  const articles = useArticles({ isBreaking: true, pageSize: 6, status: "published" });
  if (!articles.data?.length) return null;

  return (
    <div className="flex items-stretch overflow-hidden border-b border-news-line bg-news-surface">
      <span className="flex shrink-0 items-center gap-1.5 bg-primary px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
        <Radio className="h-3.5 w-3.5 animate-pulse" />
        ब्रेकिंग
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div className="flex whitespace-nowrap py-1.5 [animation:ticker_30s_linear_infinite]">
          {articles.data.concat(articles.data).map((article, index) => (
            <Link
              key={`${article.id}-${index}`}
              to="/news/$slug"
              params={{ slug: article.slug }}
              className="mx-4 text-sm text-foreground hover:text-primary"
            >
              {article.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function DateChip() {
  // Render on client only: server and client can be in different timezones.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayInHindi()), []);
  return <span>{today ?? ""}</span>;
}

export function Header() {
  const layout = useLayout();
  const theme = useTheme();
  const breaking = useArticles({ isBreaking: true, pageSize: 6, status: "published" });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const items = (layout.data?.headerMenu.items ?? []).filter((item) => item.isActive);

  return (
    <header className="sticky top-0 z-40 bg-news-surface shadow-sm">
      <div className="flex items-center gap-3 overflow-hidden bg-primary px-4 py-1.5 text-xs font-semibold text-white">
        <span className="shrink-0 border-e border-white/30 pe-3 uppercase tracking-wider">घोषणा</span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="whitespace-nowrap [animation:ticker_30s_linear_infinite]">
            {(breaking.data?.length ? breaking.data : [{ id: "announcement", title: "जबलपुर की हर बड़ी खबर सबसे पहले पढ़ें — जबलपुर ब्रेकिंग" }]).map((article, index) => (
              <span key={`${article.id}-${index}`} className="mx-6">{article.title}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="hidden border-b border-news-line md:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs text-news-muted">
          <span><DateChip /></span>
          <div className="flex items-center gap-4">
            <span>जबलपुर: अधिकतम 31°C / न्यूनतम 18°C</span>
            <button onClick={theme.toggle} aria-label="थीम बदलें" className="hover:text-primary">
              {theme.dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
      <div className={`mx-auto flex max-w-7xl items-center gap-3 px-4 transition-all ${scrolled ? "h-14" : "h-16"}`}>
        <button className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="मेनू खोलें">
          <MenuIcon className="h-6 w-6 text-foreground" />
        </button>
        <Link to="/" aria-label="जबलपुर ब्रेकिंग होम">
          <Logo />
        </Link>
        <div className="ms-auto flex items-center gap-2">
          <Link
            to="/live"
            className="flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            लाइव
          </Link>
          <Link
            to="/search"
            aria-label="खोजें"
            className="flex h-9 w-9 items-center justify-center rounded border border-news-line text-foreground transition-colors hover:bg-brand-soft"
          >
            <Search className="h-4 w-4" />
          </Link>
          <button onClick={theme.toggle} aria-label="थीम बदलें" className="flex h-9 w-9 items-center justify-center rounded border border-news-line text-foreground md:hidden">
            {theme.dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <nav className="hidden border-t border-news-line md:block">
        <div className="mx-auto flex max-w-7xl items-center px-4">
          {items.map((item) => (
            <NavItem key={item.id} item={item} />
          ))}
        </div>
      </nav>
      <BreakingTicker />
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-72 flex-col bg-news-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-news-line px-4">
              <Logo compact />
              <button onClick={() => setMobileOpen(false)} aria-label="मेनू बंद करें">
                <X className="h-5 w-5 text-foreground" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3">
              <div className="space-y-1">
                {items.filter((item) => item.type !== "location-mega").map((item) => (
                  <Link
                    key={item.id}
                    to={itemHref(item)}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
                <MobileMegaAccordion />
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
