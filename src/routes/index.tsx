import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { HeroGrid, LatestNews, CategoryBlock, LocationBlock } from "@/components/home-blocks";
import { VideoBlock, WebStoriesBlock, TrendingSidebar, WhatsAppBanner } from "@/components/blocks";
import { AdSlot } from "@/components/section";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <PublicLayout>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <HeroGrid />
          <LocationBlock />
          <CategoryBlock categorySlug="apradh" />
          <AdSlot className="my-6" />
          <LatestNews />
          <CategoryBlock categorySlug="khel" />
          <VideoBlock />
          <CategoryBlock categorySlug="rajniti" />
          <WebStoriesBlock />
          <WhatsAppBanner />
        </div>
        <aside className="space-y-6">
          <div className="sticky top-24 space-y-6">
            <TrendingSidebar />
            <AdSlot />
          </div>
        </aside>
      </div>
    </PublicLayout>
  );
}
