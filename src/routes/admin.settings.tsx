import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin-page";

export const Route = createFileRoute("/admin/settings")({
  component: () => <AdminPage title="सेटिंग्स" />,
});
