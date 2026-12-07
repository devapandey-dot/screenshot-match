import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminPagesList } from "@/components/admin-pages";

export const Route = createFileRoute("/admin/pages/")({
  component: () => (
    <AdminLayout>
      <AdminPagesList />
    </AdminLayout>
  ),
});
