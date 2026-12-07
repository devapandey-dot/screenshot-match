import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminFooterSettings } from "@/components/admin-menus-footer";

export const Route = createFileRoute("/admin/footer")({
  component: () => (
    <AdminLayout>
      <AdminFooterSettings />
    </AdminLayout>
  ),
});
