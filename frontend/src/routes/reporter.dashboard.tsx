import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminDashboard } from "@/components/admin-dashboard";

export const Route = createFileRoute("/reporter/dashboard")({
  component: () => (
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  ),
});
