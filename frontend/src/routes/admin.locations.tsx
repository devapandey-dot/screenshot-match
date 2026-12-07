import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminLocationsManager } from "@/components/admin-locations";

export const Route = createFileRoute("/admin/locations")({
  component: () => (
    <AdminLayout>
      <AdminLocationsManager />
    </AdminLayout>
  ),
});
