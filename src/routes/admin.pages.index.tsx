import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";

export const Route = createFileRoute("/admin/pages/")({
  component: () => (
    <AdminLayout>
      <h1 className="font-display text-xl font-bold text-foreground">पेज</h1>
    </AdminLayout>
  ),
});
