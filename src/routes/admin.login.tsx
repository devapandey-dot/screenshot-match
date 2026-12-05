import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";

export const Route = createFileRoute("/admin/login")({
  component: () => (
    <div className="flex min-h-screen items-center justify-center bg-news-bg">
      <div className="w-full max-w-sm rounded-lg border border-news-line bg-news-surface p-6">
        <h1 className="font-display text-xl font-bold text-foreground">लॉगिन</h1>
      </div>
    </div>
  ),
});
