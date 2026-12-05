import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useLocationTree } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function ZonePage() {
  const { zone } = Route.useParams();
  const tree = useLocationTree();
  const zoneNode = tree.data?.find((node) => node.slug === zone && node.type === "zone");

  if (tree.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!zoneNode) {
    return (
      <PublicLayout>
        <EmptyState title="क्षेत्र नहीं मिला" hint="यह ज़ोन मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  const chips = (
    <div className="mb-6 flex flex-wrap gap-2">
      {zoneNode.children.map((area) => (
        <Link
          key={area.id}
          to="/jabalpur/$zone/$area"
          params={{ zone: zone.slug, area: area.slug }}
          className="rounded-full border border-news-line bg-news-surface px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {area.name}
        </Link>
      ))}
    </div>
  );

  return (
    <PublicLayout>
      <ArticleListing
        title={zoneNode.name}
        crumbs={[{ label: "जबलपुर", href: "/jabalpur" }, { label: zoneNode.name }]}
        params={{ locationSlug: zone }}
        chips={chips}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/jabalpur/$zone")({
  component: ZonePage,
});
