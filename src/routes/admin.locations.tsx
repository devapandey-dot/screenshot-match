import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin-page";

export const Route = createFileRoute("/admin/locations")({
  component: () => <AdminPage title="क्षेत्र" />,
});
