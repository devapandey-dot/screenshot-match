import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminMediaLibrary } from "@/components/admin-media";

export const Route = createFileRoute("/admin/media")({
  component: () => (
    <AdminLayout>
      <AdminMediaLibrary />
    </AdminLayout>
  ),
});
