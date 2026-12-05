import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/")({
  component: () => (
    <PublicLayout>
      <p className="text-foreground">होम</p>
    </PublicLayout>
  ),
});
