import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminAuditLogManager } from "@/components/admin-ops";

export const Route = createFileRoute("/admin/audit-log")({
  component: () => (
    <AdminLayout>
      <AdminAuditLogManager />
    </AdminLayout>
  ),
});
