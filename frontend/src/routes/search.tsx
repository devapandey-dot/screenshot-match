import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { SearchPage } from "@/components/search-page";

export const Route = createFileRoute("/search")({
  component: () => (
    <PublicLayout>
      <SearchPage />
    </PublicLayout>
  ),
});
