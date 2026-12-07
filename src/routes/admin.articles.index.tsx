import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminArticlesList } from "@/components/admin-articles";

export const Route = createFileRoute("/admin/articles/")({
  component: () => <AdminLayout><AdminArticlesList /></AdminLayout>,
});
