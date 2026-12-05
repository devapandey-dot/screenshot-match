import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin-page";

export const Route = createFileRoute("/admin/menus")({
  component: () => <AdminPage title="मेनू" />,
});
