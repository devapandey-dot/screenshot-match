import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { ArticlePage } from "@/components/article-page";

export const Route = createFileRoute("/news/$slug")({
  component: () => (
    <PublicLayout>
      <ArticlePage />
    </PublicLayout>
  ),
});
