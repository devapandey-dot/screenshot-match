import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminArticleEditor } from "@/components/admin-articles";

export const Route = createFileRoute("/admin/articles/$id/edit")({
  component: () => {
    const { id } = Route.useParams();
    return <AdminLayout><AdminArticleEditor articleId={id} /></AdminLayout>;
  },
});
