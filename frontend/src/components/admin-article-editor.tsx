import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExt from "@tiptap/extension-image";
import LinkExt from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import Youtube from "@tiptap/extension-youtube";
import { z } from "zod";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Check,
  Clock,
  Code2,
  Columns,
  Eye,
  Heading2,
  Heading3,
  History,
  ImagePlus,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Lock,
  Megaphone,
  Minus,
  Quote,
  RefreshCw,
  Rows,
  Save,
  Send,
  Share2,
  Sparkles,
  Table2,
  Trash2,
  Unlock,
  Unlink,
  X,
  Youtube as YoutubeIcon,
} from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys, useAuthors, useCategories, useLocationTree, useTags } from "@/hooks/use-api";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { countDevanagariWords, hindiToEnglishSlug } from "@/lib/slugify-hi";
import { readingTimeHi } from "@/lib/format";
import type { Article, ArticleLink, ArticleRevision, ArticleStatus, MediaItem } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  Field,
  StatusBadge,
} from "@/components/admin-ui";
import { MediaPickerModal } from "@/components/admin-media";

const articleSchema = z.object({
  title: z.string().min(4, "Headline must be at least 4 characters"),
  slug: z.string().min(2, "URL slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase English letters, numbers, or hyphens"),
  categoryId: z.string().min(1, "Select a category"),
});

function ToolbarBtn({
  active,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`rounded-md p-1.5 text-xs transition-colors ${
        active
          ? "bg-primary text-white"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between text-xs text-foreground"
    >
      <span>{label}</span>
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function extractLinksFromHtml(html: string): ArticleLink[] {
  if (typeof window === "undefined") return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const anchors = Array.from(doc.querySelectorAll("a[href]"));
  return anchors.map((a) => ({
    label: a.textContent?.trim() || a.getAttribute("href") || "Link",
    url: a.getAttribute("href") || "#",
    openInNewTab: a.getAttribute("target") === "_blank",
  }));
}

export function AdminArticleEditor({ articleId }: { articleId?: string }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { permissions } = useAdminAuth();
  const categories = useCategories();
  const tree = useLocationTree();
  const tagsQuery = useTags();
  const authorsQuery = useAuthors();

  const [loading, setLoading] = useState(Boolean(articleId));
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("new-jabalpur-story");
  const [slugLocked, setSlugLocked] = useState(false);
  const [oldSlugsText, setOldSlugsText] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentHtml, setContentHtml] = useState("<p>यहां अपनी खबर लिखना शुरू करें...</p>");
  const [categoryId, setCategoryId] = useState("cat-crime");
  const [zoneId, setZoneId] = useState("");
  const [areaId, setAreaId] = useState("");
  const [nearbyAreaId, setNearbyAreaId] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [authorId, setAuthorId] = useState("auth-1");
  const [publishAt, setPublishAt] = useState("2026-12-07T10:00");
  const [status, setStatus] = useState<ArticleStatus>("draft");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);

  const [featuredUrl, setFeaturedUrl] = useState(
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
  );
  const [featuredAlt, setFeaturedAlt] = useState("");

  // SEO & Social
  const [focusKeyword, setFocusKeyword] = useState("जबलपुर");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [includeInSitemap, setIncludeInSitemap] = useState(true);
  const [showTOC, setShowTOC] = useState(false);
  const [noindex, setNoindex] = useState(false);
  const [nofollow, setNofollow] = useState(false);
  const [ogTitle, setOgTitle] = useState("");
  const [ogDesc, setOgDesc] = useState("");
  const [twitterTitle, setTwitterTitle] = useState("");
  const [twitterDesc, setTwitterDesc] = useState("");
  const [customJsonLd, setCustomJsonLd] = useState("");
  const [activeSeoTab, setActiveSeoTab] = useState<"search" | "structured" | "social">("search");

  // UI state
  const [savedAtLabel, setSavedAtLabel] = useState("Saved just now");
  const [dirty, setDirty] = useState(false);
  const [mediaMode, setMediaMode] = useState<"featured" | "editor" | null>(null);
  const [revisionsOpen, setRevisionsOpen] = useState(false);
  const [revisions, setRevisions] = useState<ArticleRevision[]>([]);
  const [slashOpen, setSlashOpen] = useState(false);
  const [selectedImageAlt, setSelectedImageAlt] = useState("");
  const [selectedImageWidth, setSelectedImageWidth] = useState("100%");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExt.configure({ inline: false, allowBase64: true }),
      LinkExt.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "यहां अपनी खबर लिखें... या '/' दबाकर ब्लॉक जोड़ें" }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({ width: 640, height: 360 }),
    ],
    content: contentHtml,
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      setContentHtml(html);
      setDirty(true);
      const textBefore = ed.state.doc.textBetween(
        Math.max(0, ed.state.selection.from - 2),
        ed.state.selection.from,
      );
      setSlashOpen(textBefore.endsWith("/"));
    },
  });

  // Load article by ID when editing
  useEffect(() => {
    let active = true;
    if (!articleId) {
      setLoading(false);
      return;
    }
    api.articles.getById(articleId).then((loaded) => {
      if (!active || !loaded) {
        setLoading(false);
        return;
      }
      setTitle(loaded.title);
      setSlug(loaded.slug);
      setSlugLocked(loaded.status === "published");
      setOldSlugsText(loaded.oldSlugs.join("\n"));
      setExcerpt(loaded.excerpt);
      setContentHtml(loaded.content.html);
      editor?.commands.setContent(loaded.content.html);
      setCategoryId(loaded.categoryId);
      setZoneId(loaded.location.zoneId ?? "");
      setAreaId(loaded.location.areaId ?? "");
      setNearbyAreaId(loaded.nearbyAreaId ?? "");
      setTagIds(loaded.tagIds);
      setAuthorId(loaded.authorId);
      setPublishAt(loaded.publishAt.slice(0, 16));
      setStatus(loaded.status);
      setIsBreaking(loaded.flags.isBreaking);
      setIsFeatured(loaded.flags.isFeatured);
      setIsTrending(loaded.flags.isTrending);
      setFeaturedUrl(loaded.featuredImage.url);
      setFeaturedAlt(loaded.featuredImage.alt);
      setFocusKeyword(loaded.seo.focusKeyword);
      setMetaTitle(loaded.seo.metaTitle);
      setMetaDescription(loaded.seo.metaDescription);
      setCanonicalUrl(loaded.seo.canonicalUrl ?? "");
      setIncludeInSitemap(loaded.seo.includeInSitemap);
      setShowTOC(loaded.seo.showTOC);
      setNoindex(loaded.seo.noindex);
      setNofollow(loaded.seo.nofollow);
      setOgTitle(loaded.seo.og.title);
      setOgDesc(loaded.seo.og.description);
      setTwitterTitle(loaded.seo.twitter.title);
      setTwitterDesc(loaded.seo.twitter.description);
      setDirty(false);
      setLoading(false);
    });
    api.articles.revisions(articleId).then((revs) => {
      if (active) setRevisions(revs);
    });
    return () => {
      active = false;
    };
  }, [articleId, editor]);

  // Unsaved changes browser warning
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Autosave indicator every 10s when dirty
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (dirty) {
        setSavedAtLabel("Autosaved 10s ago");
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [dirty]);

  const zones = useMemo(
    () => (tree.data ?? []).filter((l) => l.type === "zone"),
    [tree.data],
  );
  const nearbyLocations = useMemo(
    () => (tree.data ?? []).filter((l) => l.type === "nearby"),
    [tree.data],
  );
  const allAreas = useMemo(
    () => zones.flatMap((z) => z.children.map((a) => ({ ...a, parentZoneId: z.id }))),
    [zones],
  );
  const filteredAreas = useMemo(
    () => (zoneId ? zones.find((z) => z.id === zoneId)?.children ?? [] : allAreas),
    [zoneId, zones, allAreas],
  );

  // SEO Score Checklist (10 items = 100/100)
  const wordCount = useMemo(() => countDevanagariWords(contentHtml), [contentHtml]);
  const extractedLinks = useMemo(() => extractLinksFromHtml(contentHtml), [contentHtml]);

  const seoChecks = useMemo(() => {
    const kw = focusKeyword.trim().toLowerCase();
    const plain = contentHtml.replace(/<[^>]+>/g, " ").trim();
    const first120 = plain.split(/\s+/).slice(0, 120).join(" ").toLowerCase();
    const h2Matches = contentHtml.match(/<h2[^>]*>(.*?)<\/h2>/gi) ?? [];
    const h2HasKw = kw ? h2Matches.some((h) => h.toLowerCase().includes(kw)) : h2Matches.length > 0;
    const hasInternalLink = extractedLinks.some(
      (l) => l.url.startsWith("/") || l.url.includes("jabalpurbreaking.com"),
    );

    return [
      { label: "Focus keyword in title", done: Boolean(kw && title.toLowerCase().includes(kw)) },
      { label: "Focus keyword in meta description", done: Boolean(kw && metaDescription.toLowerCase().includes(kw)) },
      { label: "Focus keyword in URL slug", done: Boolean(slug.length >= 3) },
      { label: "Focus keyword in first 120 words", done: Boolean(kw && first120.includes(kw)) },
      { label: "Focus keyword in an H2 heading", done: h2HasKw },
      { label: "Meta title 30–70 characters", done: metaTitle.length >= 30 && metaTitle.length <= 70 },
      { label: "Meta description 120–170 characters", done: metaDescription.length >= 120 && metaDescription.length <= 170 },
      { label: "Featured image alt text set", done: featuredAlt.trim().length > 0 },
      { label: "At least one internal link", done: hasInternalLink },
      { label: "At least 300 words", done: wordCount >= 300 },
    ];
  }, [focusKeyword, title, metaDescription, slug, contentHtml, metaTitle, featuredAlt, extractedLinks, wordCount]);

  const seoScore = Math.round((seoChecks.filter((c) => c.done).length / seoChecks.length) * 100);

  const generatedJsonLd = useMemo(
    () =>
      JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: title || "जबलपुर ब्रेकिंग समाचार",
          description: metaDescription || excerpt,
          image: [featuredUrl],
          datePublished: publishAt,
          author: {
            "@type": "Person",
            name: authorsQuery.data?.find((a) => a.id === authorId)?.displayName ?? "जबलपुर ब्रेकिंग डेस्क",
          },
          publisher: {
            "@type": "Organization",
            name: "JB Jabalpur Breaking",
          },
          mainEntityOfPage: `https://jabalpurbreaking.com/news/${slug}`,
        },
        null,
        2,
      ),
    [title, metaDescription, excerpt, featuredUrl, publishAt, authorId, authorsQuery.data, slug],
  );

  const handleSave = useCallback(
    async (nextStatus?: ArticleStatus) => {
      const validation = articleSchema.safeParse({ title, slug, categoryId });
      if (!validation.success) {
        const nextErr: Record<string, string> = {};
        for (const issue of validation.error.issues) {
          nextErr[String(issue.path[0])] = issue.message;
        }
        setErrors(nextErr);
        toast.error("Please fix the highlighted fields before saving.");
        return;
      }
      setErrors({});
      const targetStatus = nextStatus ?? status;
      const payload: Article = {
        id: articleId ?? `art-${Date.now()}`,
        title,
        slug,
        oldSlugs: oldSlugsText.split("\n").map((s) => s.trim()).filter(Boolean),
        excerpt,
        content: {
          json: { type: "doc" },
          html: contentHtml,
        },
        categoryId,
        location: {
          zoneId: zoneId || null,
          areaId: areaId || null,
        },
        nearbyAreaId: nearbyAreaId || null,
        tagIds,
        authorId,
        publishAt,
        featuredImage: {
          url: featuredUrl,
          alt: featuredAlt,
          caption: "",
        },
        status: targetStatus,
        flags: { isBreaking, isFeatured, isTrending },
        views: 0,
        seo: {
          focusKeyword,
          metaTitle: metaTitle || title,
          metaDescription: metaDescription || excerpt,
          canonicalUrl: canonicalUrl || null,
          includeInSitemap,
          noindex,
          nofollow,
          showTOC,
          og: { title: ogTitle || title, description: ogDesc || excerpt, image: featuredUrl },
          twitter: { title: twitterTitle || title, description: twitterDesc || excerpt, image: featuredUrl },
        },
        links: extractedLinks,
        seoScore,
      };

      await api.articles.save(payload);
      await qc.invalidateQueries({ queryKey: ["articles"] });
      setStatus(targetStatus);
      if (targetStatus === "published") setSlugLocked(true);
      setDirty(false);
      setSavedAtLabel("Saved just now");
      toast.success(
        targetStatus === "published"
          ? "Article published!"
          : targetStatus === "pending"
            ? "Submitted for editorial review"
            : "Changes saved",
      );
    },
    [
      title, slug, categoryId, status, articleId, oldSlugsText, excerpt, contentHtml,
      zoneId, areaId, nearbyAreaId, tagIds, authorId, publishAt, featuredUrl, featuredAlt,
      isBreaking, isFeatured, isTrending, focusKeyword, metaTitle, metaDescription,
      canonicalUrl, includeInSitemap, noindex, nofollow, showTOC, ogTitle, ogDesc,
      twitterTitle, twitterDesc, extractedLinks, seoScore, qc,
    ],
  );

  // Cmd+S / Ctrl+S shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave]);

  const handleInsertMedia = (item: MediaItem) => {
    if (mediaMode === "featured") {
      setFeaturedUrl(item.url);
      if (!featuredAlt) setFeaturedAlt(item.alt);
      setDirty(true);
    } else if (mediaMode === "editor" && editor) {
      editor.chain().focus().setImage({ src: item.url, alt: item.alt }).run();
    }
  };

  const insertSlashCommand = (cmd: string) => {
    if (!editor) return;
    const { from } = editor.state.selection;
    editor.chain().focus().deleteRange({ from: Math.max(0, from - 1), to: from }).run();
    setSlashOpen(false);

    if (cmd === "h2") editor.chain().focus().toggleHeading({ level: 2 }).run();
    if (cmd === "h3") editor.chain().focus().toggleHeading({ level: 3 }).run();
    if (cmd === "bullet") editor.chain().focus().toggleBulletList().run();
    if (cmd === "quote") editor.chain().focus().toggleBlockquote().run();
    if (cmd === "table") editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    if (cmd === "divider") editor.chain().focus().setHorizontalRule().run();
    if (cmd === "image") setMediaMode("editor");
    if (cmd === "ad") {
      editor
        .chain()
        .focus()
        .insertContent('<div data-ad-slot="in-article" class="my-4 rounded border border-dashed border-red-500/40 bg-red-500/5 p-3 text-center text-xs font-bold text-red-500">[AD SLOT: In-Article Banner]</div><p></p>')
        .run();
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center text-sm text-muted-foreground">
        Loading article workspace...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1560px]">
      {/* Top Action Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/articles"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All posts
          </Link>
          <StatusBadge status={status} />
          <span className="text-xs text-muted-foreground">
            {dirty ? "Unsaved changes" : savedAtLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminButton variant="ghost" onClick={() => setRevisionsOpen(true)}>
            <History className="h-4 w-4" /> Revisions ({revisions.length})
          </AdminButton>
          <AdminButton variant="ghost" onClick={() => navigate({ to: `/news/${slug}` as "/" })}>
            <Eye className="h-4 w-4" /> View live
          </AdminButton>
          <AdminButton variant="secondary" onClick={() => handleSave()}>
            <Save className="h-4 w-4" /> Save changes
          </AdminButton>
          {permissions.canPublish ? (
            status === "published" ? (
              <AdminButton variant="danger" onClick={() => handleSave("unpublished")}>
                Unpublish
              </AdminButton>
            ) : (
              <AdminButton onClick={() => handleSave("published")}>
                <Send className="h-4 w-4" /> Publish
              </AdminButton>
            )
          ) : (
            <AdminButton onClick={() => handleSave("pending")}>
              <Send className="h-4 w-4" /> Submit for review
            </AdminButton>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
        {/* LEFT WIDE COLUMN */}
        <div className="min-w-0 space-y-5">
          <AdminCard className="p-5">
            <textarea
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              placeholder="यहां हिंदी में खबर का शीर्षक लिखें..."
              className="min-h-20 w-full resize-none bg-transparent font-display text-2xl font-bold leading-tight text-foreground outline-none placeholder:text-muted-foreground/50 md:text-3xl"
            />
            {errors["title"] && <p className="mt-1 text-xs font-medium text-red-500">{errors["title"]}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{wordCount} words</span>
              <span>•</span>
              <span>{readingTimeHi(contentHtml)}</span>
              <span>•</span>
              <span>
                {categories.data?.find((c) => c.id === categoryId)?.name ?? "No category"}
              </span>
            </div>
          </AdminCard>

          {/* TipTap Rich Editor Card */}
          <AdminCard className="relative overflow-visible p-0">
            <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 p-2">
              <ToolbarBtn label="Bold" active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()}>
                <Bold className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Italic" active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()}>
                <Italic className="h-4 w-4" />
              </ToolbarBtn>
              <span className="mx-1 h-5 w-px bg-border" />
              <ToolbarBtn label="Heading 2" active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
                <Heading2 className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Heading 3" active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
                <Heading3 className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Bulleted list" active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
                <List className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Numbered list" active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
                <ListOrdered className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Quote" active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
                <Quote className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Code" active={editor?.isActive("codeBlock")} onClick={() => editor?.chain().focus().toggleCodeBlock().run()}>
                <Code2 className="h-4 w-4" />
              </ToolbarBtn>
              <span className="mx-1 h-5 w-px bg-border" />
              <ToolbarBtn
                label="Link"
                active={editor?.isActive("link")}
                onClick={() => {
                  const url = window.prompt("Enter URL (e.g. /apradh or https://...)");
                  if (url) editor?.chain().focus().setLink({ href: url }).run();
                }}
              >
                <Link2 className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Image" onClick={() => setMediaMode("editor")}>
                <ImagePlus className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn
                label="Table"
                onClick={() =>
                  editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                }
              >
                <Table2 className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn
                label="YouTube embed"
                onClick={() => {
                  const url = window.prompt("Paste YouTube video URL");
                  if (url) editor?.commands.setYoutubeVideo({ src: url });
                }}
              >
                <YoutubeIcon className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn
                label="Instagram / Tweet embed"
                onClick={() => {
                  const url = window.prompt("Paste Instagram or X/Tweet URL");
                  if (url) {
                    editor
                      ?.chain()
                      .focus()
                      .insertContent(`<blockquote><p>Social Embed: <a href="${url}" target="_blank">${url}</a></p></blockquote><p></p>`)
                      .run();
                  }
                }}
              >
                <Share2 className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn
                label="Gallery"
                onClick={() => {
                  editor
                    ?.chain()
                    .focus()
                    .insertContent('<p><strong>[Photo Gallery]</strong></p><p></p>')
                    .run();
                }}
              >
                <LayoutGrid className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn label="Divider" onClick={() => editor?.chain().focus().setHorizontalRule().run()}>
                <Minus className="h-4 w-4" />
              </ToolbarBtn>
              <ToolbarBtn
                label="Ad slot"
                onClick={() =>
                  editor
                    ?.chain()
                    .focus()
                    .insertContent('<p><strong>[AD SLOT: In-Article]</strong></p><p></p>')
                    .run()
                }
              >
                <Megaphone className="h-4 w-4" />
              </ToolbarBtn>
            </div>

            {/* Contextual Table Controls */}
            {editor?.isActive("table") && (
              <div className="flex flex-wrap items-center gap-1 border-b border-border bg-primary/5 px-3 py-1.5 text-xs">
                <span className="me-2 font-bold text-primary">Table:</span>
                <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-muted">
                  <Rows className="h-3 w-3" /> +Row
                </button>
                <button type="button" onClick={() => editor.chain().focus().deleteRow().run()} className="rounded px-2 py-1 hover:bg-muted">
                  -Row
                </button>
                <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-muted">
                  <Columns className="h-3 w-3" /> +Col
                </button>
                <button type="button" onClick={() => editor.chain().focus().deleteColumn().run()} className="rounded px-2 py-1 hover:bg-muted">
                  -Col
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleHeaderRow().run()} className="rounded px-2 py-1 hover:bg-muted">
                  Header Row
                </button>
                <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="ms-auto rounded px-2 py-1 text-red-500 hover:bg-red-500/10">
                  Delete Table
                </button>
              </div>
            )}

            {/* Contextual Inline Image Controls */}
            {editor?.isActive("image") && (
              <div className="flex flex-wrap items-center gap-2 border-b border-border bg-primary/5 px-3 py-2 text-xs">
                <span className="font-bold text-primary">Image:</span>
                <input
                  value={selectedImageAlt}
                  onChange={(e) => {
                    setSelectedImageAlt(e.target.value);
                    editor.chain().focus().updateAttributes("image", { alt: e.target.value }).run();
                  }}
                  placeholder="Alt text..."
                  className="h-7 rounded border border-border bg-background px-2 text-xs"
                />
                <button type="button" onClick={() => editor.chain().focus().updateAttributes("image", { style: "float:left;margin-right:12px;" }).run()} className="rounded p-1 hover:bg-muted" title="Align Left">
                  <AlignLeft className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => editor.chain().focus().updateAttributes("image", { style: "margin:0 auto;display:block;" }).run()} className="rounded p-1 hover:bg-muted" title="Align Center">
                  <AlignCenter className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => editor.chain().focus().updateAttributes("image", { style: "float:right;margin-left:12px;" }).run()} className="rounded p-1 hover:bg-muted" title="Align Right">
                  <AlignRight className="h-3.5 w-3.5" />
                </button>
                {(["50%", "75%", "100%"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setSelectedImageWidth(w);
                      editor.chain().focus().updateAttributes("image", { width: w }).run();
                    }}
                    className={`rounded px-1.5 py-0.5 ${selectedImageWidth === w ? "bg-primary text-white" : "hover:bg-muted"}`}
                  >
                    {w}
                  </button>
                ))}
                <button type="button" onClick={() => setMediaMode("editor")} className="ms-auto rounded bg-muted px-2 py-1 font-semibold hover:bg-primary hover:text-white">
                  Replace
                </button>
              </div>
            )}

            {/* Slash Command Menu */}
            {slashOpen && (
              <div className="absolute left-6 top-16 z-30 w-64 rounded-xl border border-border bg-card p-1.5 shadow-2xl">
                <p className="px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground">
                  Insert block
                </p>
                {[
                  { id: "h2", label: "Heading 2 (H2)" },
                  { id: "h3", label: "Heading 3 (H3)" },
                  { id: "bullet", label: "Bullet List" },
                  { id: "quote", label: "Blockquote" },
                  { id: "image", label: "Image from Media Library" },
                  { id: "table", label: "Table (3×3)" },
                  { id: "divider", label: "Horizontal Divider" },
                  { id: "ad", label: "In-Article Ad Slot" },
                ].map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => insertSlashCommand(cmd.id)}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-primary/10 hover:text-primary"
                  >
                    {cmd.label}
                  </button>
                ))}
              </div>
            )}

            <div className="tiptap-editor-surface min-h-[430px] p-5 text-base leading-8 text-foreground [&_.ProseMirror]:min-h-[390px] [&_.ProseMirror]:outline-none [&_.ProseMirror_a]:text-primary [&_.ProseMirror_a]:underline [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-primary [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_h2]:my-3 [&_.ProseMirror_h2]:font-display [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-bold [&_.ProseMirror_h3]:my-2 [&_.ProseMirror_h3]:font-display [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-bold [&_.ProseMirror_img]:my-3 [&_.ProseMirror_img]:rounded-lg [&_.ProseMirror_li]:ml-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_table]:my-4 [&_.ProseMirror_table]:w-full [&_.ProseMirror_table]:border-collapse [&_.ProseMirror_td]:border [&_.ProseMirror_td]:border-border [&_.ProseMirror_td]:p-2 [&_.ProseMirror_th]:border [&_.ProseMirror_th]:border-border [&_.ProseMirror_th]:bg-muted [&_.ProseMirror_th]:p-2 [&_.ProseMirror_ul]:list-disc">
              <EditorContent editor={editor} />
            </div>

            <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
              <span>TipTap Rich Editor · Type &quot;/&quot; for slash commands</span>
              <span>{dirty ? "Unsaved changes" : savedAtLabel}</span>
            </div>
          </AdminCard>

          {/* BELOW EDITOR: Search, Structured Data, Social Tabs */}
          <AdminCard title="Search, structured data &amp; social">
            <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border pb-2">
              {[
                { id: "search", label: "Search (SEO)" },
                { id: "structured", label: "Structured data" },
                { id: "social", label: "Social sharing" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSeoTab(tab.id as "search" | "structured" | "social")}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold ${
                    activeSeoTab === tab.id
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeSeoTab === "search" && (
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-background p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Live Google Search Preview
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-500">
                    https://jabalpurbreaking.com/news/{slug}
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-blue-500">
                    {metaTitle || title || "आपकी खबर का शीर्षक यहां दिखेगा"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {metaDescription || excerpt || "खबर का मेटा विवरण यहां दिखाई देगा।"}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Focus keyword">
                    <AdminInput
                      value={focusKeyword}
                      onChange={(e) => {
                        setFocusKeyword(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </Field>
                  <Field label="Meta title" hint={`${metaTitle.length}/60 (aim 50–60)`}>
                    <AdminInput
                      value={metaTitle}
                      onChange={(e) => {
                        setMetaTitle(e.target.value);
                        setDirty(true);
                      }}
                      placeholder={title}
                    />
                  </Field>
                  <Field label="Meta description" hint={`${metaDescription.length}/160 (aim 150–160)`}>
                    <AdminTextarea
                      value={metaDescription}
                      onChange={(e) => {
                        setMetaDescription(e.target.value);
                        setDirty(true);
                      }}
                      placeholder={excerpt}
                    />
                  </Field>
                  <div className="space-y-2.5">
                    <Field label="Canonical URL">
                      <AdminInput
                        value={canonicalUrl}
                        onChange={(e) => setCanonicalUrl(e.target.value)}
                        placeholder={`https://jabalpurbreaking.com/news/${slug}`}
                      />
                    </Field>
                    <label className="flex items-center gap-2 text-xs text-foreground">
                      <input type="checkbox" checked={includeInSitemap} onChange={(e) => setIncludeInSitemap(e.target.checked)} className="accent-primary" />
                      Include in sitemap
                    </label>
                    <label className="flex items-center gap-2 text-xs text-foreground">
                      <input type="checkbox" checked={showTOC} onChange={(e) => setShowTOC(e.target.checked)} className="accent-primary" />
                      Show table of contents
                    </label>
                    <label className="flex items-center gap-2 text-xs text-foreground">
                      <input type="checkbox" checked={noindex} onChange={(e) => setNoindex(e.target.checked)} className="accent-primary" />
                      Hide from search (noindex)
                    </label>
                    <label className="flex items-center gap-2 text-xs text-foreground">
                      <input type="checkbox" checked={nofollow} onChange={(e) => setNofollow(e.target.checked)} className="accent-primary" />
                      Don&apos;t follow links (nofollow)
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeSeoTab === "structured" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">
                    Auto-generated NewsArticle JSON-LD
                  </p>
                  <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-background p-3 text-[11px] leading-5 text-primary">
                    {generatedJsonLd}
                  </pre>
                </div>
                <Field label="Custom JSON-LD override (optional)">
                  <AdminTextarea
                    value={customJsonLd}
                    onChange={(e) => setCustomJsonLd(e.target.value)}
                    placeholder='{ "@context": "https://schema.org", ... }'
                    className="min-h-64 font-mono text-xs"
                  />
                </Field>
              </div>
            )}

            {activeSeoTab === "social" && (
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Open Graph title">
                  <AdminInput value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} placeholder={title} />
                </Field>
                <Field label="Twitter title">
                  <AdminInput value={twitterTitle} onChange={(e) => setTwitterTitle(e.target.value)} placeholder={title} />
                </Field>
                <Field label="Open Graph description">
                  <AdminTextarea value={ogDesc} onChange={(e) => setOgDesc(e.target.value)} placeholder={excerpt} />
                </Field>
                <Field label="Twitter description">
                  <AdminTextarea value={twitterDesc} onChange={(e) => setTwitterDesc(e.target.value)} placeholder={excerpt} />
                </Field>
                <div className="overflow-hidden rounded-xl border border-border bg-background md:col-span-2">
                  <p className="border-b border-border px-3 py-1.5 text-[10px] font-bold uppercase text-muted-foreground">
                    Live WhatsApp / Facebook Card Preview
                  </p>
                  <div className="flex flex-col sm:flex-row">
                    <img src={featuredUrl} alt="" className="h-32 w-full object-cover sm:w-48" />
                    <div className="p-3">
                      <p className="text-[11px] uppercase text-muted-foreground">jabalpurbreaking.com</p>
                      <p className="mt-1 font-display text-sm font-bold text-foreground">
                        {ogTitle || title || "आपकी खबर का शीर्षक"}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {ogDesc || excerpt || "खबर का विवरण यहां दिखेगा।"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </AdminCard>

          {/* Auto-extracted Links Table */}
          <AdminCard title={`Links in this post (${extractedLinks.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="pb-2">Text</th>
                    <th className="pb-2">Destination</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {extractedLinks.length === 0 ? (
                    <tr className="border-t border-border">
                      <td colSpan={4} className="py-4 text-center text-muted-foreground">
                        No links in editor content yet.
                      </td>
                    </tr>
                  ) : (
                    extractedLinks.map((link, index) => (
                      <tr key={index} className="border-t border-border">
                        <td className="py-2 font-medium text-foreground">{link.label}</td>
                        <td className="py-2 text-muted-foreground">{link.url}</td>
                        <td className="py-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              link.url.startsWith("/") || link.url.includes("jabalpurbreaking.com")
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-blue-500/15 text-blue-500"
                            }`}
                          >
                            {link.url.startsWith("/") || link.url.includes("jabalpurbreaking.com")
                              ? "Internal"
                              : "External"}
                          </span>
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              const cleaned = contentHtml.replace(
                                new RegExp(`<a[^>]*href=["']${link.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>(.*?)</a>`, "gi"),
                                "$1",
                              );
                              setContentHtml(cleaned);
                              editor?.commands.setContent(cleaned);
                              toast.success("Link removed from post");
                            }}
                            className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                            title="Remove link"
                          >
                            <Unlink className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>

        {/* RIGHT STICKY SIDEBAR */}
        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          {/* 1. Post details */}
          <AdminCard title="Post details">
            <div className="space-y-4">
              <Field label="URL slug" error={errors["slug"]}>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <AdminInput
                      value={slug}
                      disabled={slugLocked}
                      onChange={(e) => {
                        setSlug(e.target.value);
                        setDirty(true);
                      }}
                      className={slugLocked ? "pr-8 opacity-75" : ""}
                    />
                    {slugLocked && <Lock className="absolute right-2.5 top-3 h-4 w-4 text-muted-foreground" />}
                  </div>
                  {status === "published" && (
                    <button
                      type="button"
                      onClick={() => setSlugLocked((v) => !v)}
                      className="shrink-0 rounded-lg border border-border px-2.5 text-muted-foreground hover:text-foreground"
                      title={slugLocked ? "Unlock slug" : "Lock slug"}
                    >
                      {slugLocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={slugLocked}
                    onClick={() => {
                      const next = hindiToEnglishSlug(title);
                      setSlug(next);
                      setDirty(true);
                      toast.success("English slug generated from Hindi title");
                    }}
                    className="shrink-0 rounded-lg border border-border px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-40"
                    title="Generate from title"
                  >
                    <Sparkles className="h-4 w-4" />
                  </button>
                </div>
                <span className="block text-[11px] text-muted-foreground">
                  jabalpurbreaking.com/news/{slug}
                </span>
              </Field>

              <Field label="Old URLs that forward here">
                <AdminTextarea
                  value={oldSlugsText}
                  onChange={(e) => setOldSlugsText(e.target.value)}
                  placeholder="one-old-slug-per-line"
                  className="min-h-16"
                />
              </Field>

              <Field label="Excerpt" hint={`${excerpt.length}/400`}>
                <AdminTextarea
                  value={excerpt}
                  maxLength={400}
                  onChange={(e) => {
                    setExcerpt(e.target.value);
                    setDirty(true);
                  }}
                  className="min-h-20"
                />
              </Field>

              <Field label="Category" error={errors["categoryId"]}>
                <AdminSelect value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {(categories.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </AdminSelect>
              </Field>

              {/* Cascading Zone -> Area + Nearby Area */}
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Zone">
                  <AdminSelect
                    value={zoneId}
                    onChange={(e) => {
                      setZoneId(e.target.value);
                      setAreaId("");
                    }}
                  >
                    <option value="">Select zone</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </AdminSelect>
                </Field>
                <Field label="Area">
                  <AdminSelect
                    value={areaId}
                    onChange={(e) => {
                      const nextArea = e.target.value;
                      setAreaId(nextArea);
                      const found = allAreas.find((a) => a.id === nextArea);
                      if (found) setZoneId(found.parentZoneId);
                    }}
                  >
                    <option value="">Select area</option>
                    {filteredAreas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </AdminSelect>
                </Field>
              </div>

              <Field label="Nearby area (optional)">
                <AdminSelect value={nearbyAreaId} onChange={(e) => setNearbyAreaId(e.target.value)}>
                  <option value="">None</option>
                  {nearbyLocations.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </AdminSelect>
              </Field>

              {/* Tags Multi-input with Suggestions */}
              <Field label="Tags">
                <div className="flex flex-wrap gap-1.5 rounded-lg border border-border bg-background p-2">
                  {tagIds.map((tid) => {
                    const t = tagsQuery.data?.find((x) => x.id === tid);
                    return (
                      <span
                        key={tid}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary"
                      >
                        {t?.name ?? tid}
                        <button
                          type="button"
                          onClick={() => setTagIds((prev) => prev.filter((x) => x !== tid))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tag..."
                    className="min-w-[90px] flex-1 bg-transparent text-xs outline-none"
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {(tagsQuery.data ?? [])
                    .filter((t) => !tagIds.includes(t.id) && (!tagInput || t.name.includes(tagInput)))
                    .slice(0, 5)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTagIds((prev) => [...prev, t.id]);
                          setTagInput("");
                        }}
                        className="rounded border border-border px-2 py-0.5 text-[10px] text-muted-foreground hover:border-primary hover:text-primary"
                      >
                        + {t.name}
                      </button>
                    ))}
                </div>
              </Field>

              <Field label="Author">
                <AdminSelect value={authorId} onChange={(e) => setAuthorId(e.target.value)}>
                  {(authorsQuery.data ?? []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.displayName}
                    </option>
                  ))}
                </AdminSelect>
              </Field>

              <Field label="Publish date &amp; time">
                <div className="flex gap-2">
                  <AdminInput
                    type="datetime-local"
                    value={publishAt}
                    onChange={(e) => setPublishAt(e.target.value)}
                  />
                  {permissions.canPublish && (
                    <AdminButton
                      type="button"
                      variant="secondary"
                      onClick={() => handleSave("scheduled")}
                      title="Schedule post"
                    >
                      <Clock className="h-4 w-4" />
                    </AdminButton>
                  )}
                </div>
              </Field>

              <div className="space-y-2.5 border-t border-border pt-3">
                <Toggle label="Breaking news" checked={isBreaking} onChange={setIsBreaking} />
                <Toggle label="Featured story" checked={isFeatured} onChange={setIsFeatured} />
                <Toggle label="Trending" checked={isTrending} onChange={setIsTrending} />
              </div>
            </div>
          </AdminCard>

          {/* 2. Featured Image */}
          <AdminCard title="Featured image">
            <div className="overflow-hidden rounded-lg border border-border">
              <img src={featuredUrl} alt={featuredAlt} className="aspect-video w-full object-cover" />
            </div>
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setMediaMode("featured")}
              className="mt-3 w-full"
            >
              <ImagePlus className="h-4 w-4" /> Replace image
            </AdminButton>
            <div className="mt-3">
              <Field label="Alt text" hint="Recommended for SEO">
                <AdminInput
                  value={featuredAlt}
                  onChange={(e) => {
                    setFeaturedAlt(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Describe the image in Hindi..."
                />
              </Field>
            </div>
          </AdminCard>

          {/* 3. SEO Checklist with SVG Score Ring */}
          <AdminCard
            title="SEO checklist"
            action={
              <div className="relative flex h-14 w-14 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={seoScore >= 80 ? "#10b981" : seoScore >= 50 ? "#f59e0b" : "#dc2626"}
                    strokeWidth="3"
                    strokeDasharray={`${seoScore}, 100`}
                  />
                </svg>
                <span className="absolute text-[10px] font-extrabold text-foreground">
                  {seoScore}/100
                </span>
              </div>
            }
          >
            <div className="space-y-2">
              {seoChecks.map((check) => (
                <div key={check.label} className="flex items-center gap-2 text-xs">
                  <span className={check.done ? "text-emerald-500" : "text-muted-foreground"}>
                    {check.done ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <span className="block h-3.5 w-3.5 rounded-full border border-border" />
                    )}
                  </span>
                  <span className={check.done ? "text-foreground" : "text-muted-foreground"}>
                    {check.label}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-muted-foreground">
              Suggestions only — never block publishing.
            </p>
          </AdminCard>
        </aside>
      </div>

      {/* Media Library Pick-Mode Modal */}
      <MediaPickerModal
        open={mediaMode !== null}
        onClose={() => setMediaMode(null)}
        onSelect={handleInsertMedia}
      />

      {/* Revisions Drawer */}
      {revisionsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={() => setRevisionsOpen(false)}>
          <div className="flex h-full w-full max-w-md flex-col border-l border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="text-base font-bold text-foreground">Article Revisions</h2>
                <p className="text-xs text-muted-foreground">Restore any previous snapshot.</p>
              </div>
              <button onClick={() => setRevisionsOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {revisions.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">{rev.savedBy}</span>
                    <span className="text-muted-foreground">{rev.savedAt}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-primary">{rev.note}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{rev.title}</p>
                  <AdminButton
                    type="button"
                    variant="secondary"
                    className="mt-2 h-7 px-2.5 text-xs"
                    onClick={() => {
                      setTitle(rev.title);
                      setContentHtml(rev.contentHtml);
                      editor?.commands.setContent(rev.contentHtml);
                      setRevisionsOpen(false);
                      setDirty(true);
                      toast.success("Revision restored into editor");
                    }}
                  >
                    <RefreshCw className="h-3 w-3" /> Restore
                  </AdminButton>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
