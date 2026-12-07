import { AdminLayout } from "@/components/admin-layout";

export function AdminPage({ title }: { title: string }) {
  return (
    <AdminLayout>
      <h1 className="font-display text-xl font-bold text-foreground">{title}</h1>
    </AdminLayout>
  );
}
