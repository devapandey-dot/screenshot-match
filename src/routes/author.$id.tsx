import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticleListing } from "@/components/article-listing";
import { useAuthor } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function AuthorPage() {
  const { id } = Route.useParams();
  const author = useAuthor(id);

  if (author.isLoading) {
    return (
      <PublicLayout>
        <div className="mb-6 h-10 w-64 animate-pulse rounded bg-muted" />
      </PublicLayout>
    );
  }

  if (!author.data) {
    return (
      <PublicLayout>
        <EmptyState title="लेखक नहीं मिला" hint="यह लेखक मौजूद नहीं है।" />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <ArticleListing
        title={author.data.displayName}
        crumbs={[{ label: author.data.displayName }]}
        accentLabel={author.data.role}
        params={{ authorId: id }}
      />
    </PublicLayout>
  );
}

export const Route = createFileRoute("/author/$id")({
  component: AuthorPage,
});
