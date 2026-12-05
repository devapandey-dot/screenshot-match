import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/videos")({
  component: () => (
    <PublicLayout>
      <h1 className="font-display text-2xl font-bold text-foreground">वीडियो</h1>
    </PublicLayout>
  ),
});
