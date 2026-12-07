import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { useArticles, useCategories } from "@/hooks/use-api";
import { timeAgoHi } from "@/lib/format";
import { ArticleCard, ArticleCardSkeleton, ArticleRowSkeleton } from "@/components/article-card";
import { SectionHeading, EmptyState } from "@/components/section";

export function HeroGrid() {
  const categories = useCategories();
  const articles = useArticles({ pageSize: 5, status: "published" });

  if (articles.isLoading || !articles.data) {
    return (
      <section className="grid gap-4 lg:grid-cols-2">
        <ArticleCardSkeleton />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  const [lead, ...rest] = articles.data;
  const leadCategory = categories.data?.find((item) => item.id === lead?.categoryId);

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      {lead && (
      <Link
        to="/news/$slug"
        params={{ slug: lead.slug }}
        className="group relative block overflow-hidden rounded bg-news-surface"
      >
        <div className="aspect-[16/10] w-full overflow-hidden">
          <img
            src={lead.featuredImage.url}
            alt={lead.featuredImage.alt}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 pt-12">
          {leadCategory && (
            <span className="mb-1 inline-block bg-primary px-2 py-0.5 text-xs font-bold uppercase text-white">
              {leadCategory.name}
            </span>
          )}
          <h2 className="font-display text-xl font-bold leading-snug text-white md:text-2xl">
            {lead.title}
          </h2>
          <p className="mt-1 flex items-center gap-1 text-xs text-white/80">
            <Clock className="h-3 w-3" /> {timeAgoHi(lead.publishAt)}
          </p>
        </div>
      </Link>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {rest.map((article) => (
          <ArticleCard key={article.id} article={article} categories={categories.data} size="small" />
        ))}
      </div>
    </section>
  );
}

export function LatestNews() {
  const categories = useCategories();
  const articles = useArticles({ pageSize: 10, status: "published" });

  if (articles.isLoading || !articles.data) {
    return (
      <section className="my-8">
        <div className="mb-4 h-8 w-40 animate-pulse rounded bg-muted" />
        {Array.from({ length: 5 }, (_, i) => (
          <ArticleRowSkeleton key={i} />
        ))}
      </section>
    );
  }

  return (
    <section className="my-8">
      <SectionHeading title="ताज़ा खबरें" />
      <div>
        {articles.data.map((article) => {
          const category = categories.data?.find((item) => item.id === article.categoryId);
          return (
            <Link
              key={article.id}
              to="/news/$slug"
              params={{ slug: article.slug }}
              className="group flex items-start gap-3 border-b border-news-line py-3"
            >
              <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 bg-primary" />
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold leading-snug text-foreground group-hover:text-primary">
                  {article.title}
                </h3>
                <p className="mt-1 text-xs text-news-muted">
                  {category?.name} • <time dateTime={article.publishAt}>{timeAgoHi(article.publishAt)}</time>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function CategoryBlock({ categorySlug }: { categorySlug: string }) {
  const categories = useCategories();
  const articles = useArticles({ categorySlug, pageSize: 5, status: "published" });
  const category = categories.data?.find((item) => item.slug === categorySlug);

  if (articles.isLoading) {
    return (
      <section className="my-8">
        <div className="mb-4 h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 md:grid-cols-2">
          <ArticleCardSkeleton />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <ArticleCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!articles.data?.length) return null;

  const [lead, ...rest] = articles.data;

  return (
    <section className="my-8">
      <SectionHeading
        title={category?.name ?? categorySlug}
        action={
          <Link to="/$categorySlug" params={{ categorySlug }} className="text-sm font-semibold text-primary hover:underline">
            सभी देखें
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {lead && (
          <ArticleCard article={lead} categories={categories.data} size="large" />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {rest.map((article) => (
            <ArticleCard key={article.id} article={article} categories={categories.data} size="small" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LocationBlock({ zoneSlug }: { zoneSlug?: string }) {
  const categories = useCategories();
  const articles = useArticles({ locationSlug: zoneSlug, pageSize: 6, status: "published" });

  if (articles.isLoading) {
    return (
      <section className="my-8">
        <div className="mb-4 h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (!articles.data?.length) return null;

  return (
    <section className="my-8">
      <SectionHeading title="आपके इलाके की खबरें" />
      <div className="mb-4 flex flex-wrap gap-2">
        {["west", "north", "east", "cantt", "south"].map((slug) => (
          <Link
            key={slug}
            to="/jabalpur/$zone"
            params={{ zone: slug }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              zoneSlug === slug
                ? "border-primary bg-primary text-white"
                : "border-news-line bg-news-surface text-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {slug === "west" && "पश्चिम"}
            {slug === "north" && "उत्तर"}
            {slug === "east" && "पूर्व"}
            {slug === "cantt" && "कैंट"}
            {slug === "south" && "दक्षिण"}
          </Link>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.data.map((article) => (
          <ArticleCard key={article.id} article={article} categories={categories.data} size="small" />
        ))}
      </div>
    </section>
  );
}

export { EmptyState };
