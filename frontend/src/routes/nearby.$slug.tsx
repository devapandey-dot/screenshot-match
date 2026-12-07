import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useLocationTree } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function NearbyPage() {
  const { slug } = Route.useParams();
  const tree = useLocationTree();
  const node = tree.data?.find((item) => item.slug === slug && item.type === "nearby");

  if (tree.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!node) {
    return (
      <PublicLayout>
        <EmptyState title="क्षेत्र नहीं मिला" hint="यह क्षेत्र मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <ArticleListing
        title={node.name}
        crumbs={[{ label: "नजदीकी क्षेत्र", href: "/jabalpur" }, { label: node.name }]}
        params={{ locationSlug: slug }}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/nearby/$slug")({
  component: NearbyPage,
});
