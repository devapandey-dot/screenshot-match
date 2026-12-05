import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";

export const Route = createFileRoute("/admin/articles/new")({
  component: () => (
    <AdminLayout>
      <h1 className="font-display text-xl font-bold text-foreground">नया आलेख</h1>
    </AdminLayout>
  ),
});
