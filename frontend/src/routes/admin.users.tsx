import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminUsersManager } from "@/components/admin-ops";

export const Route = createFileRoute("/admin/users")({
  component: () => (
    <AdminLayout>
      <AdminUsersManager />
    </AdminLayout>
  ),
});
