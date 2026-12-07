import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { VideosPage } from "@/components/simple-pages";

export const Route = createFileRoute("/videos")({
  component: () => (
    <PublicLayout>
      <VideosPage />
    </PublicLayout>
  ),
});
