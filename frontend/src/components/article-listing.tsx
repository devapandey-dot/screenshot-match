import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useArticles, useCategories, useAuthor, useLocations } from "@/hooks/use-api";
import { ArticleCard, ArticleCardSkeleton } from "@/components/article-card";
import { SectionHeading, EmptyState, AdSlot } from "@/components/section";
import { Breadcrumb, type Crumb } from "@/components/breadcrumb";
import { TrendingSidebar } from "@/components/blocks";
import { EmptyState as EmptyMsg } from "@/components/section";

export function ArticleListing({
  title,
  crumbs,
  params,
  chips,
  accentLabel,
}: {
  title: string;
  crumbs: Crumb[];
  params: Parameters<typeof useArticles>[0];
  chips?: ReactNode;
  accentLabel?: string;
}) {
  const categories = useCategories();
  const articles = useArticles({ ...params, status: "published" });

  const featured = articles.data?.[0];
  const rest = articles.data?.slice(1) ?? [];
  const featuredCategory = categories.data?.find((item) => item.id === featured?.categoryId);

  return (
    <div>
      <Breadcrumb items={crumbs} />
      <h1 className="mb-1 font-display text-2xl font-bold text-foreground md:text-3xl">{title}</h1>
      {accentLabel && <p className="mb-4 text-sm text-news-muted">{accentLabel}</p>}
      <div aria-hidden="true" className="mb-6 h-1 w-20 rounded bg-primary" />

      {chips}

      {articles.isLoading ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-4">
            <ArticleCardSkeleton />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </div>
          </div>
          <TrendingSidebar />
        </div>
      ) : !articles.data?.length ? (
        <EmptyMsg title="अभी कोई खबर नहीं" hint="इस श्रेणी में नई खबरें जल्द ही जोड़ी जाएंगी।" />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            {featured && (
              <Link
                to="/news/$slug"
                params={{ slug: featured.slug }}
                className="group mb-6 block overflow-hidden rounded border border-news-line bg-news-surface"
              >
                <div className="aspect-[16/8] overflow-hidden">
                  <img
                    src={featured.featuredImage.url}
                    alt={featured.featuredImage.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  {featuredCategory && (
                    <span className="mb-1 inline-block text-xs font-bold uppercase tracking-wide text-primary">
                      {featuredCategory.name}
                    </span>
                  )}
                  <h2 className="font-display text-xl font-bold leading-snug text-foreground group-hover:text-primary md:text-2xl">
                    {featured.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-news-muted">{featured.excerpt}</p>
                </div>
              </Link>
            )}
            {rest.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((article) => (
                  <ArticleCard key={article.id} article={article} categories={categories.data} size="small" />
                ))}
              </div>
            ) : (
              !featured && <EmptyState title="अभी कोई खबर नहीं" />
            )}
          </div>
          <aside className="space-y-6">
            <div className="sticky top-24 space-y-6">
              <TrendingSidebar />
              <AdSlot />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
