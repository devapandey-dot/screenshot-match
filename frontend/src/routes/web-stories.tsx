import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { WebStoriesPage } from "@/components/simple-pages";

export const Route = createFileRoute("/web-stories")({
  component: () => (
    <PublicLayout>
      <WebStoriesPage />
    </PublicLayout>
  ),
});
