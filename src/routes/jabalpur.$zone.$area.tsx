import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/jabalpur/$zone/$area")({
  component: () => (
    <PublicLayout>
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">क्षेत्र</h1>
      </div>
    </PublicLayout>
  ),
});
