import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminMenuManager } from "@/components/admin-menus-footer";

export const Route = createFileRoute("/admin/menus")({
  component: () => (
    <AdminLayout>
      <AdminMenuManager />
    </AdminLayout>
  ),
});
