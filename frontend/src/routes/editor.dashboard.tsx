import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminDashboard } from "@/components/admin-dashboard";

export const Route = createFileRoute("/editor/dashboard")({
  component: () => (
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  ),
});
