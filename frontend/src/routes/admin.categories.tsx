import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminCategoriesManager } from "@/components/admin-taxonomy";

export const Route = createFileRoute("/admin/categories")({
  component: () => (
    <AdminLayout>
      <AdminCategoriesManager />
    </AdminLayout>
  ),
});
