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

function NavItem({
  item,
  onMobileNavigate,
}: {
  item: MenuItem;
  onMobileNavigate?: () => void;
}) {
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
          className="flex items-center gap-1 rounded px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-black/15"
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
      className="relative rounded px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-black/15"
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

function HeaderSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    navigate({ to: "/search", search: { q } });
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="खोजें"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded border border-news-line text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        <Search className="h-4 w-4" />
      </button>
      {open && (
        <form
          onSubmit={submit}
          className="absolute end-0 top-full z-50 mt-2 flex w-64 items-center gap-2 rounded border border-news-line bg-news-surface p-2 shadow-lg md:w-80"
        >
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="खबर खोजें..."
            className="h-9 min-w-0 flex-1 rounded bg-muted px-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            className="h-9 shrink-0 rounded bg-primary px-3 text-xs font-bold text-white transition-colors hover:bg-brand-dark"
          >
            खोजें
          </button>
        </form>
      )}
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
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const breaking = useArticles({ isBreaking: true, pageSize: 6, status: "published" });
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = (layout.data?.headerMenu.items ?? []).filter((item) => item.isActive);
  const announcementItems: Array<{ id: string; slug: string; title: string }> = breaking.data?.length
    ? breaking.data.map((a) => ({ id: a.id, slug: a.slug, title: a.title }))
    : [{ id: "announcement", slug: "", title: "जबलपुर की हर बड़ी खबर सबसे पहले पढ़ें — JB जबलपुर ब्रेकिंग" }];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-primary bg-news-surface shadow-sm">
      {/* Topmost Running Announcement Bar (deep red) */}
      <div className="bg-gradient-to-r from-[#991b1b] via-[#dc2626] to-[#991b1b] text-xs font-semibold text-white">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 overflow-hidden px-4 py-1.5 sm:px-6 lg:px-8">
          <span className="flex shrink-0 items-center gap-1.5 border-e border-white/30 pe-3 font-bold uppercase tracking-wider">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            घोषणा
          </span>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="flex whitespace-nowrap [animation:ticker_32s_linear_infinite]">
              {announcementItems.concat(announcementItems).map((article, index) => (
                <span key={`${article.id}-${index}`} className="mx-6 inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                  {article.slug ? (
                    <Link to="/news/$slug" params={{ slug: article.slug }} className="hover:underline">
                      {article.title}
                    </Link>
                  ) : (
                    article.title
                  )}
                </span>
              ))}
            </div>
          </div>
          <span className="hidden shrink-0 text-[11px] text-white/85 md:inline">
            <DateChip />
          </span>
        </div>
      </div>

      {/* NewsWeek-Pro style header:
          - At top: Left (MENU + Search), Center (Logo), Right (Theme + My account + लाइव TV) + Nav row below
          - On scroll: Single compact row with Left-aligned Logo + Right-aligned Nav items */}
      <div className="bg-gradient-to-b from-red-50/80 to-news-surface dark:from-red-950/35 dark:to-news-surface">
        <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-0 sm:px-6 lg:px-8">
          <div className="flex items-center justify-start gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="मेनू खोलें"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground hover:text-primary"
            >
              <span className="hidden sm:inline">MENU</span>
              <MenuIcon className="h-5 w-5 text-primary" />
            </button>
            <Link to="/" aria-label="जबलपुर ब्रेकिंग होम" className="shrink-0 md:hidden">
              <Logo size="sm" />
            </Link>
          </div>

          <Link to="/" aria-label="जबलपुर ब्रेकिंग होम" className="hidden justify-self-center md:block">
            <Logo size="lg" />
          </Link>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <HeaderSearch />
            <button
              onClick={theme.toggle}
              aria-label="थीम बदलें"
              className="flex h-8 w-8 items-center justify-center rounded border border-news-line text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {theme.dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/admin/login"
              className="hidden items-center gap-1.5 text-xs font-semibold text-foreground transition-colors hover:text-primary md:inline-flex"
            >
              मेरा खाता
            </Link>
          </div>
        </div>
      </div>

      {/* Centered Horizontal Category Nav (Bold Red Bar) */}
      <nav className="hidden bg-primary text-white shadow-inner md:block">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-1 px-4 py-1 sm:px-6 lg:px-8">
          {items.map((item) => (
            <NavItem key={item.id} item={item} />
          ))}
        </div>
      </nav>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-72 flex-col bg-news-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-news-line px-4">
              <Logo size="sm" />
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
                <div className="mt-4 space-y-2 border-t border-news-line pt-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const q = query.trim();
                      if (!q) return;
                      setMobileOpen(false);
                      navigate({ to: "/search", search: { q } });
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="खबर खोजें..."
                      className="h-9 min-w-0 flex-1 rounded border border-news-line bg-news-surface px-3 text-sm text-foreground outline-none focus:border-primary"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 rounded bg-primary px-3 text-xs font-bold text-white"
                    >
                      खोजें
                    </button>
                  </form>
                  <Link
                    to="/admin/login"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded bg-primary/10 px-3 py-2 text-sm font-bold text-primary"
                  >
                    Admin CMS Login
                  </Link>
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
