import { Link } from "@tanstack/react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgoHi } from "@/lib/format";
import type { Article, Category } from "@/types";

function categoryOf(article: Article, categories?: Category[]) {
  return categories?.find((item) => item.id === article.categoryId);
}

function ArticleImage({ article, className }: { article: Article; className: string }) {
  return (
    <img
      src={article.featuredImage.url}
      alt={article.featuredImage.alt}
      loading="lazy"
      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${className}`}
    />
  );
}

export function ArticleCard({
  article,
  categories,
  size = "small",
}: {
  article: Article;
  categories?: Category[] | undefined;
  size?: "small" | "medium" | "large";
}) {
  const category = categoryOf(article, categories);
  const titleSize = size === "large" ? "text-xl md:text-2xl" : size === "medium" ? "text-base" : "text-sm";

  return (
    <Link to="/news/$slug" params={{ slug: article.slug }} className="group block">
      <article className="overflow-hidden rounded border border-news-line bg-news-surface transition-shadow hover:shadow-md">
        <div className="aspect-video overflow-hidden bg-muted">
          <ArticleImage article={article} className="" />
        </div>
        <div className="p-3">
          {category && (
            <span className="mb-1 inline-block text-xs font-bold uppercase tracking-wide text-primary">
              {category.name}
            </span>
          )}
          <h3 className={`font-display font-bold leading-snug text-foreground ${titleSize}`}>
            {article.title}
          </h3>
          {size !== "small" && (
            <p className="mt-2 line-clamp-2 text-sm text-news-muted">{article.excerpt}</p>
          )}
          <time className="mt-2 block text-xs text-news-muted" dateTime={article.publishAt}>
            {timeAgoHi(article.publishAt)}
          </time>
        </div>
      </article>
    </Link>
  );
}

export function ArticleListRow({ article, categories }: { article: Article; categories?: Category[] | undefined }) {
  const category = categoryOf(article, categories);
  return (
    <Link
      to="/news/$slug"
      params={{ slug: article.slug }}
      className="group flex gap-3 border-b border-news-line py-3 last:border-b-0"
    >
      <div className="h-20 w-28 shrink-0 overflow-hidden rounded bg-muted sm:h-24 sm:w-36">
        <ArticleImage article={article} className="" />
      </div>
      <div className="min-w-0">
        {category && (
          <span className="text-xs font-bold uppercase tracking-wide text-primary">{category.name}</span>
        )}
        <h3 className="font-display text-sm font-bold leading-snug text-foreground group-hover:text-primary sm:text-base">
          {article.title}
        </h3>
        <time className="mt-1 block text-xs text-news-muted" dateTime={article.publishAt}>
          {timeAgoHi(article.publishAt)}
        </time>
      </div>
    </Link>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded border border-news-line bg-news-surface">
      <Skeleton className="aspect-video rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

export function ArticleRowSkeleton() {
  return (
    <div className="flex gap-3 border-b border-news-line py-3">
      <Skeleton className="h-20 w-28 shrink-0 sm:h-24 sm:w-36" />
      <div className="flex-1 space-y-2 py-1">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

export function ArticleGrid({ articles, categories }: { articles: Article[]; categories?: Category[] | undefined }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} categories={categories} size="medium" />
      ))}
    </div>
  );
}

export function ArticleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}
