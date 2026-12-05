import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";

export const Route = createFileRoute("/jabalpur/$zone")({
  component: () => (
    <PublicLayout>
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">ज़ोन</h1>
      </div>
      <Outlet />
    </PublicLayout>
  ),
});
