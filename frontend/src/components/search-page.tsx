import { useEffect, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { PublicLayout } from "@/components/public-layout";
import { useArticles, useCategories, useLocationTree } from "@/hooks/use-api";
import { ArticleGrid, ArticleGridSkeleton } from "@/components/article-card";
import { SectionHeading, EmptyState } from "@/components/section";

export function SearchPage() {
  const urlQuery = useSearch({ strict: false }) as { q?: string };
  const [search, setSearch] = useState(typeof urlQuery.q === "string" ? urlQuery.q : "");
  const [categorySlug, setCategorySlug] = useState("");
  const [locationSlug, setLocationSlug] = useState("");
  const [days, setDays] = useState("");

  useEffect(() => {
    if (typeof urlQuery.q === "string") setSearch(urlQuery.q);
  }, [urlQuery.q]);

  const categories = useCategories();
  const tree = useLocationTree();

  const publishAfter = days
    ? new Date(Date.now() - Number(days) * 86400000).toISOString()
    : undefined;

  const articles = useArticles({
    search: search || undefined,
    categorySlug: categorySlug || undefined,
    locationSlug: locationSlug || undefined,
    publishAfter,
    pageSize: 24,
    status: "published",
  });

  return (
    <PublicLayout>
      <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">खोजें</h1>
      <div aria-hidden="true" className="mb-6 mt-2 h-1 w-20 rounded bg-primary" />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="खबर खोजें..."
          className="rounded border border-news-line bg-news-surface px-4 py-2.5 text-foreground outline-none focus:border-primary"
        />
        <select
          value={categorySlug}
          onChange={(event) => setCategorySlug(event.target.value)}
          className="rounded border border-news-line bg-news-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="">सभी श्रेणियां</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          value={locationSlug}
          onChange={(event) => setLocationSlug(event.target.value)}
          className="rounded border border-news-line bg-news-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="">सभी इलाके</option>
          {tree.data?.filter((node) => node.type === "zone").map((zone) => (
            <optgroup key={zone.id} label={zone.name}>
              {zone.children.map((area) => (
                <option key={area.id} value={area.slug}>
                  {area.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <select
          value={days}
          onChange={(event) => setDays(event.target.value)}
          className="rounded border border-news-line bg-news-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="">कभी भी</option>
          <option value="1">आज</option>
          <option value="7">पिछले 7 दिन</option>
          <option value="30">पिछले 30 दिन</option>
        </select>
      </div>

      <div className="mt-6">
        <SectionHeading
          title={search ? `"${search}" के परिणाम` : "ताज़ा खबरें"}
        />
        {articles.isLoading ? (
          <ArticleGridSkeleton count={6} />
        ) : articles.data?.length ? (
          <ArticleGrid articles={articles.data} categories={categories.data} />
        ) : (
          <EmptyState title="कोई खबर नहीं मिली" hint="दूसरे शब्दों से खोजें या फ़िल्टर बदलें।" />
        )}
      </div>
    </PublicLayout>
  );
}
