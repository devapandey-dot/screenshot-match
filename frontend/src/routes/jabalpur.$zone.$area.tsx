import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useLocationTree } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function AreaPage() {
  const { zone, area } = Route.useParams();
  const tree = useLocationTree();
  const zoneNode = tree.data?.find((node) => node.slug === zone && node.type === "zone");
  const areaNode = zoneNode?.children.find((node) => node.slug === area);

  if (tree.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!zoneNode || !areaNode) {
    return (
      <PublicLayout>
        <EmptyState title="इलाका नहीं मिला" hint="यह इलाका मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <ArticleListing
        title={areaNode.name}
        crumbs={[
          { label: "जबलपुर", href: "/jabalpur" },
          { label: zoneNode.name, href: `/jabalpur/${zone}` },
          { label: areaNode.name },
        ]}
        params={{ locationSlug: area }}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/jabalpur/$zone/$area")({
  component: AreaPage,
});
