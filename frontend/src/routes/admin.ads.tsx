import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminAdsManager } from "@/components/admin-ops";

export const Route = createFileRoute("/admin/ads")({
  component: () => (
    <AdminLayout>
      <AdminAdsManager />
    </AdminLayout>
  ),
});
