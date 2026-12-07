import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminRedirectsManager } from "@/components/admin-ops";

export const Route = createFileRoute("/admin/redirects")({
  component: () => (
    <AdminLayout>
      <AdminRedirectsManager />
    </AdminLayout>
  ),
});
