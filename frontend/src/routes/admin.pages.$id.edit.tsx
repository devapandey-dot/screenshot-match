import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";
import { AdminPageBuilder } from "@/components/admin-pages";

export const Route = createFileRoute("/admin/pages/$id/edit")({
  component: function PageBuilderRoute() {
    const { id } = Route.useParams();
    return (
      <AdminLayout>
        <AdminPageBuilder pageId={id} />
      </AdminLayout>
    );
  },
});
