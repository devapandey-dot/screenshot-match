import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { Calendar, Clock, Link2, MapPin, Share2 } from "lucide-react";
import { useArticle, useAuthor, useArticles, useCategories, useLocationTree, useTags } from "@/hooks/use-api";
import { ArticleGrid, ArticleGridSkeleton } from "@/components/article-card";
import { AdSlot, EmptyState, SectionHeading } from "@/components/section";
import { TrendingSidebar, WhatsAppBanner } from "@/components/blocks";
import { Breadcrumb } from "@/components/breadcrumb";
import { formatDateHi, timeAgoHi, readingTimeHi } from "@/lib/format";

function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent">
      <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progress}%` }} />
    </div>
  );
}

function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const shareTargets = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, bg: "bg-[#25D366]", icon: null, text: "वा" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, bg: "bg-[#1877F2]", icon: null, text: "f" },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`, bg: "bg-black", icon: null, text: "𝕏" },
  ];

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      {shareTargets.map((target) => (
        <a
          key={target.label}
          href={target.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${target.label} पर साझा करें`}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white transition-transform hover:scale-110 ${target.bg}`}
        >
          {target.text}
        </a>
      ))}
      <button
        onClick={copy}
        aria-label="लिंक कॉपी करें"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-news-line text-foreground transition-transform hover:scale-110"
      >
        {copied ? "✓" : <Link2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

function TableOfContents({ html }: { html: string }) {
  const headings = useMemo(() => {
    const matches = [...html.matchAll(/<h([23])[^>]*>(.*?)<\/h\1>/g)];
    return matches.map((match) => ({
      level: Number(match[1]),
      text: (match[2] ?? "").replace(/<[^>]+>/g, ""),
    }));
  }, [html]);

  if (headings.length < 2) return null;

  return (
    <nav className="mb-6 rounded border border-news-line bg-news-surface p-4" aria-label="विषय-सूची">
      <h2 className="mb-3 border-b-2 border-primary pb-1 font-display text-base font-bold text-foreground">
        विषय-सूची
      </h2>
      <ol className="space-y-1.5">
        {headings.map((heading, index) => (
          <li key={index} className={heading.level === 3 ? "ps-4" : ""}>
            <span className="text-sm text-news-muted">• {heading.text}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ArticlePage() {
  const { slug } = useParams({ strict: false }) as { slug: string };
  const article = useArticle(slug);
  const categories = useCategories();
  const tags = useTags();
  const tree = useLocationTree();
  const author = useAuthor(article.data?.authorId ?? "");
  const earlyCategory = categories.data?.find((item) => item.id === article.data?.categoryId);
  const related = useArticles({
    ...(article.data?.id ? { excludeId: article.data.id } : {}),
    pageSize: 3,
    status: "published",
    ...(earlyCategory ? { categorySlug: earlyCategory.slug } : {}),
  });

  if (article.isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 py-8">
        <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
        <div className="aspect-video w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4/6 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!article.data) {
    return (
      <EmptyState
        title="खबर नहीं मिली"
        hint="यह खबर हटा दी गई है या लिंक गलत है।"
      />
    );
  }

  const data = article.data;
  const category = earlyCategory;
  const articleTags = tags.data?.filter((tag) => data.tagIds.includes(tag.id)) ?? [];
  const areaNode = tree.data
    ?.flatMap((zone) => zone.children)
    .find((area) => area.id === data.location.areaId);

  return (
    <article>
      <ReadingProgress />
      <Breadcrumb
        items={[
          ...(category ? [{ label: category.name, href: `/${category.slug}` }] : []),
          ...(areaNode ? [{ label: areaNode.name, href: `/jabalpur/${areaNode.slug}` }] : []),
        ]}
      />
      {category && (
        <Link
          to="/$categorySlug"
          params={{ categorySlug: category.slug }}
          className="mb-3 inline-block bg-primary px-2 py-0.5 text-xs font-bold uppercase text-white hover:bg-primary-dark"
        >
          {category.name}
        </Link>
      )}
      <h1 className="font-display text-2xl font-bold leading-tight text-foreground md:text-4xl">
        {data.title}
      </h1>
      <p className="mt-3 text-base text-news-muted md:text-lg">{data.excerpt}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-y border-news-line py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
            {author.data?.displayName?.[0] ?? "?"}
          </div>
          <div className="text-sm">
            <p className="font-semibold text-foreground">{author.data?.displayName}</p>
            <p className="text-xs text-news-muted">
              <Calendar className="me-1 inline h-3 w-3" />
              <time dateTime={data.publishAt}>{formatDateHi(data.publishAt)}</time>
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1 text-xs text-news-muted">
          <Clock className="h-3.5 w-3.5" /> {readingTimeHi(data.content.html)}
        </span>
        {areaNode && (
          <span className="flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-xs font-semibold text-primary">
            <MapPin className="h-3 w-3" /> {areaNode.name}
          </span>
        )}
        <div className="ms-auto">
          <ShareButtons title={data.title} />
        </div>
      </div>

      <figure className="mt-6">
        <div className="aspect-video overflow-hidden rounded bg-muted">
          <img
            src={data.featuredImage.url}
            alt={data.featuredImage.alt}
            className="h-full w-full object-cover"
          />
        </div>
        {data.featuredImage.caption && (
          <figcaption className="mt-2 text-center text-xs text-news-muted">
            {data.featuredImage.caption}
          </figcaption>
        )}
      </figure>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {data.seo.showTOC && <TableOfContents html={data.content.html} />}
          <div
            className="prose prose-sm md:prose-base max-w-none text-foreground [&_a]:text-primary [&_blockquote]:border-s-4 [&_blockquote]:border-primary [&_blockquote]:bg-brand-soft/40 [&_blockquote]:py-2 [&_blockquote]:ps-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_img]:rounded [&_li]:marker:text-primary [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-news-line [&_td]:p-2 [&_th]:border [&_th]:border-news-line [&_th]:bg-muted [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: data.content.html }}
          />
          {articleTags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {articleTags.map((tag) => (
                <Link
                  key={tag.id}
                  to="/tag/$slug"
                  params={{ slug: tag.slug }}
                  className="rounded-full border border-news-line px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
          <WhatsAppBanner />
        </div>
        <aside className="space-y-6">
          <div className="sticky top-24 space-y-6">
            <TrendingSidebar excludeId={data.id} />
            <AdSlot />
          </div>
        </aside>
      </div>

      <section className="mt-10">
        <SectionHeading title="संबंधित खबरें" />
        {related.isLoading ? (
          <ArticleGridSkeleton count={3} />
        ) : related.data?.length ? (
          <ArticleGrid articles={related.data} categories={categories.data} />
        ) : (
          <EmptyState title="अभी कोई संबंधित खबर नहीं" />
        )}
      </section>
    </article>
  );
}
