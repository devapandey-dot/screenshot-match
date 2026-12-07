import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { LivePage } from "@/components/simple-pages";

export const Route = createFileRoute("/live")({
  component: () => (
    <PublicLayout>
      <LivePage />
    </PublicLayout>
  ),
});
