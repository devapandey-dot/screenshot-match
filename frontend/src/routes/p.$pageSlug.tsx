import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { StaticPageView } from "@/components/simple-pages";

export const Route = createFileRoute("/p/$pageSlug")({
  component: () => (
    <PublicLayout>
      <StaticPageView />
    </PublicLayout>
  ),
});
