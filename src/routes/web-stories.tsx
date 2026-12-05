import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/web-stories")({
  component: () => (
    <PublicLayout>
      <h1 className="font-display text-2xl font-bold text-foreground">वेब स्टोरीज़</h1>
    </PublicLayout>
  ),
});
