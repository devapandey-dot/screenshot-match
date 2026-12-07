import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useCategories, useLocationTree } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function CategoryPage() {
  const { categorySlug } = Route.useParams();
  const categories = useCategories();
  const category = categories.data?.find((item) => item.slug === categorySlug);

  if (categories.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!category) {
    return (
      <PublicLayout>
        <EmptyState title="श्रेणी नहीं मिली" hint="यह श्रेणी मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <ArticleListing
        title={category.name}
        crumbs={[{ label: category.name }]}
        params={{ categorySlug }}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/$categorySlug")({
  component: CategoryPage,
});
