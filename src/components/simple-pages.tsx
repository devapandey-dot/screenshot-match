import { Link, useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PublicLayout } from "@/components/public-layout";
import { useArticles, useCategories, usePage } from "@/hooks/use-api";
import { ArticleCard, ArticleCardSkeleton, ArticleGrid } from "@/components/article-card";
import { SectionHeading, EmptyState } from "@/components/section";

function SimpleListing({
  title,
  params,
  emptyTitle,
}: {
  title: string;
  params: Parameters<typeof useArticles>[0];
  emptyTitle: string;
}) {
  const categories = useCategories();
  const articles = useArticles({ ...params, status: "published" });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">{title}</h1>
      <div aria-hidden="true" className="mb-6 mt-2 h-1 w-20 rounded bg-primary" />
      {articles.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      ) : articles.data?.length ? (
        <ArticleGrid articles={articles.data} categories={categories.data} />
      ) : (
        <EmptyState title={emptyTitle} hint="जल्द ही नई खबरें जोड़ी जाएंगी।" />
      )}
    </div>
  );
}

export function VideosPage() {
  return (
    <PublicLayout>
      <SimpleListing title="वीडियो" params={{ categorySlug: "manoranjan" }} emptyTitle="कोई वीडियो नहीं" />
    </PublicLayout>
  );
}

export function WebStoriesPage() {
  return (
    <PublicLayout>
      <SimpleListing title="वेब स्टोरीज़" params={{ categorySlug: "web-stories" }} emptyTitle="कोई स्टोरी नहीं" />
    </PublicLayout>
  );
}

export function LivePage() {
  const articles = useArticles({ isBreaking: true, pageSize: 10, status: "published" });

  return (
    <PublicLayout>
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 animate-pulse rounded-full bg-primary" />
        <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">लाइव अपडेट</h1>
      </div>
      <div aria-hidden="true" className="mb-6 mt-2 h-1 w-20 rounded bg-primary" />
      {articles.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-muted" />
          ))}
        </div>
      ) : articles.data?.length ? (
        <div className="space-y-3">
          {articles.data.map((article) => (
            <Link
              key={article.id}
              to="/news/$slug"
              params={{ slug: article.slug }}
              className="block rounded border-s-4 border-primary bg-news-surface p-4 transition-shadow hover:shadow-md"
            >
              <h2 className="font-display text-base font-bold text-foreground">{article.title}</h2>
              <p className="mt-1 text-sm text-news-muted">{article.excerpt}</p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="अभी कोई लाइव अपडेट नहीं" hint="बड़ी घटनाओं पर यहां लाइव अपडेट मिलेंगे।" />
      )}
    </PublicLayout>
  );
}

export function StaticPageView() {
  const { pageSlug } = useParams({ strict: false }) as { pageSlug: string };
  const page = usePage(pageSlug ?? "");

  return (
    <PublicLayout>
      {page.isLoading ? (
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </div>
      ) : page.data ? (
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">{page.data.title}</h1>
          <div aria-hidden="true" className="mb-6 mt-2 h-1 w-20 rounded bg-primary" />
          <p className="text-foreground">{page.data.seo.metaDescription}</p>
        </div>
      ) : (
        <EmptyState title="पेज नहीं मिला" />
      )}
    </PublicLayout>
  );
}
