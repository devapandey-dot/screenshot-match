import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useTags } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function TagPage() {
  const { slug } = Route.useParams();
  const tags = useTags();
  const tag = tags.data?.find((item) => item.slug === slug);

  if (tags.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!tag) {
    return (
      <PublicLayout>
        <EmptyState title="टैग नहीं मिला" hint="यह टैग मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <ArticleListing
        title={`#${tag.name}`}
        crumbs={[{ label: tag.name }]}
        params={{ tagSlug: slug }}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/tag/$slug")({
  component: TagPage,
});
