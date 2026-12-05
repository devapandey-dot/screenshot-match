import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

function CategoryPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">श्रेणी</h1>
    </div>
  );
}

export const Route = createFileRoute("/$categorySlug")({
  component: CategoryPage,
});
