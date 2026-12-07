import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminSettingsManager } from "@/components/admin-ops";

export const Route = createFileRoute("/admin/settings")({
  component: () => (
    <AdminLayout>
      <AdminSettingsManager />
    </AdminLayout>
  ),
});
