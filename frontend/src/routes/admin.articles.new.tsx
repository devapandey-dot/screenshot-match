import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminArticleEditor } from "@/components/admin-articles";

export const Route = createFileRoute("/admin/articles/new")({
  component: () => <AdminLayout><AdminArticleEditor /></AdminLayout>,
});
