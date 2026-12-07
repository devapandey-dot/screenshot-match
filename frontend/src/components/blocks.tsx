import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { useArticles, useCategories } from "@/hooks/use-api";
import { ArticleCard, ArticleCardSkeleton } from "@/components/article-card";
import { SectionHeading, EmptyState } from "@/components/section";

export function VideoBlock() {
  const categories = useCategories();
  const articles = useArticles({ categorySlug: "manoranjan", pageSize: 8 });

  if (articles.isLoading) {
    return (
      <section className="my-8">
        <div className="mb-4 h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }, (_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (!articles.data?.length) return null;

  return (
    <section className="my-8">
      <SectionHeading
        title="वीडियो"
        action={
          <Link to="/videos" className="text-sm font-semibold text-primary hover:underline">
            सभी देखें
          </Link>
        }
      />
      <div className="flex gap-4 overflow-x-auto pb-2">
        {articles.data.map((article) => (
          <div key={article.id} className="w-64 shrink-0">
            <ArticleCard article={article} categories={categories.data} size="medium" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function WebStoriesBlock() {
  const categories = useCategories();
  const articles = useArticles({ categorySlug: "web-stories", pageSize: 8 });

  if (articles.isLoading) {
    return (
      <section className="my-8">
        <div className="mb-4 h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="flex gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-64 w-36 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (!articles.data?.length) return null;

  return (
    <section className="my-8">
      <SectionHeading title="वेब स्टोरीज़" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {articles.data.map((article) => (
          <Link
            key={article.id}
            to="/news/$slug"
            params={{ slug: article.slug }}
            className="group relative w-36 shrink-0 overflow-hidden rounded-xl"
          >
            <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-muted">
              <img
                src={article.featuredImage.url}
                alt={article.featuredImage.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                <p className="line-clamp-3 text-xs font-semibold text-white">{article.title}</p>
              </div>
              <Play className="absolute right-2 top-2 h-5 w-5 text-white/80" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TrendingSidebar({ excludeId }: { excludeId?: string }) {
  const articles = useArticles({ sort: "views", pageSize: 10, excludeId, status: "published" });
  const categories = useCategories();

  if (articles.isLoading) {
    return (
      <section className="rounded border border-news-line bg-news-surface p-4">
        <div className="mb-4 h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-4 w-full animate-pulse rounded bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (!articles.data?.length) return null;

  return (
    <section className="rounded border border-news-line bg-news-surface p-4">
      <h2 className="mb-4 border-b-2 border-primary pb-2 font-display text-lg font-bold text-foreground">
        ट्रेंडिंग खबरें
      </h2>
      <ol className="space-y-3">
        {articles.data.map((article, index) => {
          const category = categories.data?.find((item) => item.id === article.categoryId);
          return (
            <li key={article.id}>
              <Link
                to="/news/$slug"
                params={{ slug: article.slug }}
                className="group flex items-start gap-3"
              >
                <span className="font-display text-2xl font-extrabold leading-none text-primary/30 group-hover:text-primary">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
                    {article.title}
                  </h3>
                  {category && <span className="text-xs text-news-muted">{category.name}</span>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function WhatsAppBanner() {
  return (
    <a
      href="https://wa.me/"
      target="_blank"
      rel="noopener noreferrer"
      className="my-6 flex items-center justify-between gap-3 rounded border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-3 transition-colors hover:bg-[#25D366]/20"
    >
      <div>
        <p className="font-bold text-foreground">WhatsApp चैनल जॉइन करें</p>
        <p className="text-sm text-news-muted">जबलपुर की हर बड़ी खबर सबसे पहले आपके फोन पर</p>
      </div>
      <span className="rounded bg-[#25D366] px-4 py-2 text-sm font-bold text-white">जॉइन करें</span>
    </a>
  );
}

export { EmptyState };
