import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/live")({
  component: () => (
    <PublicLayout>
      <h1 className="font-display text-2xl font-bold text-foreground">लाइव</h1>
    </PublicLayout>
  ),
});
