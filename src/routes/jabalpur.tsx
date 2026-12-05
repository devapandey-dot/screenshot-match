import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/jabalpur")({
  component: () => (
    <PublicLayout>
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">जबलपुर</h1>
      </div>
      <Outlet />
    </PublicLayout>
  ),
});
