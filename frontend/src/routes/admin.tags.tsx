import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminTagsManager } from "@/components/admin-taxonomy";

export const Route = createFileRoute("/admin/tags")({
  component: () => (
    <AdminLayout>
      <AdminTagsManager />
    </AdminLayout>
  ),
});
