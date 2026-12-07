import { Link } from "@tanstack/react-router";
import { useLocationTree } from "@/hooks/use-api";

export interface Crumb {
  label: string;
  href?: string | undefined;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="ब्रेडक्रंब" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-news-muted">
      <Link to="/" className="hover:text-primary">
        होम
      </Link>
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-1">
          <span aria-hidden="true">›</span>
          {item.href ? (
            <Link to={item.href} className="hover:text-primary">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function CategoryBreadcrumb({ name }: { name: string }) {
  return <Breadcrumb items={[{ label: name }]} />;
}

export function LocationBreadcrumb({ zoneSlug, areaSlug }: { zoneSlug?: string; areaSlug?: string }) {
  const tree = useLocationTree();
  const zoneNode = zoneSlug ? tree.data?.find((zone) => zone.slug === zoneSlug) : undefined;
  const areaNode = zoneNode?.children.find((area) => area.slug === areaSlug);

  const items: Crumb[] = [{ label: "जबलपुर", href: "/jabalpur" }];
  if (zoneNode) {
    items.push({ label: zoneNode.name, href: areaSlug ? `/jabalpur/${zoneSlug}` : undefined });
  }
  if (areaNode && areaSlug && zoneSlug) {
    items.push({ label: areaNode.name });
  }

  return <Breadcrumb items={items} />;
}

export function TagBreadcrumb({ name }: { name: string }) {
  return <Breadcrumb items={[{ label: "टैग" }, { label: name }]} />;
}

export function AuthorBreadcrumb({ name }: { name: string }) {
  return <Breadcrumb items={[{ label: "लेखक" }, { label: name }]} />;
}

export function StaticBreadcrumb({ label }: { label: string }) {
  return <Breadcrumb items={[{ label }]} />;
}
