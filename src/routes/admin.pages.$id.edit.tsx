import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";

export const Route = createFileRoute("/admin/pages/$id/edit")({
  component: () => (
    <AdminLayout>
      <h1 className="font-display text-xl font-bold text-foreground">पेज संपादित करें</h1>
    </AdminLayout>
  ),
});
