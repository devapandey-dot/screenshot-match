import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useArticles, useCategories } from "@/hooks/use-api";
import { formatDateHi, timeAgoHi } from "@/lib/format";
import { ArticleCard, ArticleCardSkeleton, ArticleRowSkeleton } from "@/components/article-card";
import { SectionHeading, EmptyState } from "@/components/section";

export function TopHeadlineStrip() {
  const articles = useArticles({ pageSize: 8, status: "published" });
  const [offset, setOffset] = useState(0);
  const list = articles.data ?? [];
  if (!list.length) return null;
  const visible = list.slice(offset, offset + 4);

  return (
    <section className="mb-6 border-b border-news-line pb-5">
      <div className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOffset((v) => Math.max(0, v - 1))}
          disabled={offset === 0}
          aria-label="पिछली खबरें"
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-news-line bg-news-surface text-news-muted transition-colors hover:border-primary hover:text-primary disabled:opacity-30 md:flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((article) => (
            <Link
              key={article.id}
              to="/news/$slug"
              params={{ slug: article.slug }}
              className="group block border-e border-news-line pe-3 last:border-e-0"
            >
              <p className="line-clamp-2 text-xs font-bold leading-snug text-foreground group-hover:text-primary">
                {article.flags.isBreaking && (
                  <span className="me-1.5 inline-block bg-primary px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    BREAKING
                  </span>
                )}
                {article.title}
              </p>
              <span className="mt-1 block text-[11px] text-news-muted">{formatDateHi(article.publishAt)}</span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOffset((v) => (v + 4 < list.length ? v + 1 : 0))}
          aria-label="अगली खबरें"
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-news-line bg-news-surface text-news-muted transition-colors hover:border-primary hover:text-primary md:flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

export function HeroGrid() {
  const categories = useCategories();
  const articles = useArticles({ pageSize: 14, status: "published" });
  const popular = useArticles({ pageSize: 5, status: "published", sort: "views" });
  const [freshOffset, setFreshOffset] = useState(0);

  if (articles.isLoading || !articles.data) {
    return (
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[240px_1fr_240px_260px]">
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <ArticleRowSkeleton key={i} />
          ))}
        </div>
        <ArticleCardSkeleton />
        <div className="space-y-4">
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <ArticleRowSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  const all = articles.data;
  const lead = all[0];
  const middleCards = all.slice(1, 3);
  const freshPool = all.slice(3);
  const freshList = freshPool.slice(freshOffset, freshOffset + 5);
  const leadCategory = categories.data?.find((item) => item.id === lead?.categoryId);

  return (
    <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[230px_minmax(0,1.4fr)_230px_260px]">
      {/* Left: Fresh stories list */}
      <div className="flex flex-col sm:order-2 lg:order-none">
        <div className="mb-3 border-b-2 border-primary pb-2">
          <h2 className="font-display text-xl font-extrabold text-foreground">ताज़ा खबरें</h2>
          <p className="text-[10px] font-bold uppercase tracking-wider text-news-muted">
            TODAY: EDITOR&apos;S HAND PICKED
          </p>
        </div>
        <div className="flex-1 divide-y divide-news-line">
          {freshList.map((article) => {
            const cat = categories.data?.find((c) => c.id === article.categoryId);
            return (
              <Link
                key={article.id}
                to="/news/$slug"
                params={{ slug: article.slug }}
                className="group block py-3 first:pt-1"
              >
                <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-foreground group-hover:text-primary">
                  {article.flags.isBreaking && (
                    <span className="me-1 inline-block bg-primary px-1 py-0.5 text-[9px] font-extrabold uppercase text-white">
                      LIVE
                    </span>
                  )}
                  {article.title}
                </h3>
                <p className="mt-1 text-[11px] text-news-muted">
                  <span className="font-bold uppercase text-primary">{cat?.name ?? "खबर"}</span>{" "}
                  <span className="ms-1">{formatDateHi(article.publishAt)}</span>
                </p>
              </Link>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setFreshOffset((v) => Math.max(0, v - 1))}
            disabled={freshOffset === 0}
            aria-label="पिछली ताज़ा खबरें"
            className="rounded p-1 text-news-muted hover:text-primary disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setFreshOffset((v) => (v + 5 < freshPool.length ? v + 1 : 0))}
            aria-label="अगली ताज़ा खबरें"
            className="rounded p-1 text-news-muted hover:text-primary"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center: Tall Featured Hero Card (leads the page on mobile) */}
      {lead && (
        <Link
          to="/news/$slug"
          params={{ slug: lead.slug }}
          className="group relative order-first flex min-h-[280px] overflow-hidden rounded bg-black sm:col-span-2 lg:order-none lg:col-span-1 lg:min-h-[500px]"
        >
          <img
            src={lead.featuredImage.url}
            alt={lead.featuredImage.alt}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
          <div className="relative mt-auto p-5 md:p-6">
            {leadCategory && (
              <span className="mb-2 inline-block bg-primary px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                {leadCategory.name}
              </span>
            )}
            <h1 className="font-display text-2xl font-extrabold leading-tight text-white md:text-3xl">
              {lead.title}
            </h1>
            <p className="mt-2 line-clamp-3 text-sm text-white/85">{lead.excerpt}</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-white/70">
              <Clock className="h-3.5 w-3.5" /> {timeAgoHi(lead.publishAt)}
            </p>
          </div>
        </Link>
      )}

      {/* Middle-Right: 2 Stacked Medium Image Cards */}
      <div className="flex flex-col gap-5 sm:order-3 lg:order-none">
        {middleCards.map((article) => {
          const cat = categories.data?.find((c) => c.id === article.categoryId);
          return (
            <Link
              key={article.id}
              to="/news/$slug"
              params={{ slug: article.slug }}
              className="group block"
            >
              <div className="aspect-[16/10] overflow-hidden rounded bg-muted">
                <img
                  src={article.featuredImage.url}
                  alt={article.featuredImage.alt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                {cat?.name ?? "जबलपुर"}
              </p>
              <h3 className="mt-1 line-clamp-3 font-display text-base font-bold leading-snug text-foreground group-hover:text-primary">
                {article.title}
              </h3>
            </Link>
          );
        })}
      </div>

      {/* Far Right: Popular Sidebar Card */}
      <div className="sm:order-4 lg:order-none">
        <h2 className="mb-3 border-b-2 border-primary pb-2 font-display text-xl font-extrabold text-foreground">
          लोकप्रिय
        </h2>
        <div className="divide-y divide-news-line rounded border border-t-2 border-news-line border-t-primary bg-news-surface p-4 shadow-sm">
          {(popular.data ?? all.slice(0, 5)).map((article) => {
            const cat = categories.data?.find((c) => c.id === article.categoryId);
            return (
              <Link
                key={article.id}
                to="/news/$slug"
                params={{ slug: article.slug }}
                className="group block py-3 first:pt-0 last:pb-0"
              >
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                  {cat?.name ?? "ट्रेंडिंग"}
                </p>
                <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-bold leading-snug text-foreground group-hover:text-primary">
                  {article.title}
                </h3>
                <p className="mt-1 text-[11px] text-news-muted">{formatDateHi(article.publishAt)}</p>
              </Link>
            );
          })}
        </div>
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
