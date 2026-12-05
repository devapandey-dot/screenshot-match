import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/nearby/$slug")({
  component: () => (
    <PublicLayout>
      <h1 className="font-display text-2xl font-bold text-foreground">नजदीकी क्षेत्र</h1>
    </PublicLayout>
  ),
});
