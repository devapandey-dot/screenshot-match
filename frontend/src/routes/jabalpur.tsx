import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { usePage } from "@/hooks/use-api";
import { EmptyState } from "@/components/section";

function JabalpurPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">जबलपुर समाचार</h1>
      <div aria-hidden="true" className="mb-6 mt-2 h-1 w-20 rounded bg-primary" />
      <p className="text-news-muted">अपना इलाका चुनें — ऊपर मेनू में ज़ोन और इलाके की पूरी सूची है।</p>
    </div>
  );
}

export const Route = createFileRoute("/jabalpur")({
  component: () => (
    <PublicLayout>
      <JabalpurPage />
    </PublicLayout>
  ),
});
