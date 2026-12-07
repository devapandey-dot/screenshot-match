import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import {
  ArrowLeft,
  Code,
  FileText,
  Film,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  MapPin,
  Megaphone,
  Monitor,
  Newspaper,
  PenLine,
  Plus,
  Radio,
  Save,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys, useCategories, usePages } from "@/hooks/use-api";
import type { Page, PageBlock } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  AdminTextarea,
  Field,
  StatusBadge,
} from "@/components/admin-ui";

const BLOCK_LIBRARY = [
  { type: "hero", label: "Hero", icon: LayoutGrid },
  { type: "ticker", label: "Ticker", icon: Radio },
  { type: "latest-news", label: "Latest News", icon: Newspaper },
  { type: "category-block", label: "Category Block", icon: Layers },
  { type: "location-block", label: "Location Block", icon: MapPin },
  { type: "video", label: "Video", icon: Film },
  { type: "web-stories", label: "Web Stories", icon: Sparkles },
  { type: "ad-slot", label: "Ad Slot", icon: Megaphone },
  { type: "rich-text", label: "Rich Text", icon: FileText },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "custom-html", label: "Custom HTML", icon: Code },
];

const DEFAULT_HOME_BLOCKS: PageBlock[] = [
  { id: "blk-1", type: "ticker", order: 1, data: { title: "ताज़ा बुलेटिन", limit: 4 } },
  { id: "blk-2", type: "hero", order: 2, data: { title: "Hero Grid", layout: "newsweek-3col", limit: 10 } },
  { id: "blk-3", type: "location-block", order: 3, data: { title: "जबलपुर क्षेत्रवार खबरें", limit: 6 } },
  { id: "blk-4", type: "category-block", order: 4, data: { title: "अपराध", categorySlug: "apradh", limit: 5, layout: "grid" } },
  { id: "blk-5", type: "ad-slot", order: 5, data: { title: "Mid-Page Ad Banner", slot: "in-article" } },
  { id: "blk-6", type: "latest-news", order: 6, data: { title: "ताज़ा खबरें", limit: 8 } },
];

function SortableBlockRow({
  block,
  selected,
  onSelect,
  onRemove,
}: {
  block: PageBlock;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const def = BLOCK_LIBRARY.find((b) => b.type === block.type);
  const Icon = def?.icon ?? Layers;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
        selected ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/40"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab text-muted-foreground hover:text-foreground"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-foreground">
          {String(block.data["title"] ?? def?.label ?? block.type)}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {def?.label ?? block.type}
          {block.data["limit"] ? ` · Limit: ${String(block.data["limit"])}` : ""}
          {block.data["categorySlug"] ? ` · /${String(block.data["categorySlug"])}` : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        title="Configure block"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
        title="Remove block"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function AdminPagesList() {
  const pages = usePages();
  const qc = useQueryClient();

  const handleCreatePage = async () => {
    const title = window.prompt("Page title (Hindi or English):");
    if (!title) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `page-${Date.now()}`;
    const created: Page = {
      id: `page-${Date.now()}`,
      title,
      slug,
      status: "draft",
      blocks: [{ id: `blk-${Date.now()}`, type: "rich-text", order: 1, data: { title } }],
      seo: {
        focusKeyword: "",
        metaTitle: title,
        metaDescription: "",
        canonicalUrl: null,
        includeInSitemap: true,
        noindex: false,
        nofollow: false,
        showTOC: false,
        og: { title, description: "", image: "" },
        twitter: { title, description: "", image: "" },
      },
    };
    await api.pages.save(created);
    await qc.invalidateQueries({ queryKey: queryKeys.pages });
    toast.success("New page created");
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Page Builder"
        title="Pages"
        description="Design the homepage and static pages with drag-and-drop content blocks."
        actions={
          <AdminButton onClick={handleCreatePage}>
            <Plus className="h-4 w-4" /> New page
          </AdminButton>
        }
      />
      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">Page title</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Blocks</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/60 bg-primary/5">
                <td className="px-4 py-3 font-bold text-foreground">Homepage (मुख्य पृष्ठ)</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">/</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">6 blocks</td>
                <td className="px-4 py-3">
                  <StatusBadge status="published" />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to="/admin/pages/$id/edit"
                    params={{ id: "home" }}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-dark"
                  >
                    <PenLine className="h-3.5 w-3.5" /> Open Builder
                  </Link>
                </td>
              </tr>
              {(pages.data ?? []).map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-semibold text-foreground">{p.title}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">/p/{p.slug}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{p.blocks.length} blocks</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to="/admin/pages/$id/edit"
                      params={{ id: p.id }}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <PenLine className="h-3.5 w-3.5" /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}

export function AdminPageBuilder({ pageId }: { pageId: string }) {
  const categories = useCategories();
  const qc = useQueryClient();
  const sensors = useSensors(useSensor(PointerSensor));

  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<PageBlock[]>(DEFAULT_HOME_BLOCKS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    api.pages.getById(pageId).then((loaded) => {
      if (loaded) {
        setPage(loaded);
        if (loaded.blocks.length > 0) setBlocks(loaded.blocks);
      }
    });
  }, [pageId]);

  const selectedBlock = blocks.find((b) => b.id === selectedId) ?? null;

  const addBlock = (type: string, label: string) => {
    const created: PageBlock = {
      id: `blk-${Date.now()}`,
      type,
      order: blocks.length + 1,
      data: {
        title: label,
        limit: 5,
        layout: "grid",
        categorySlug: categories.data?.[0]?.slug ?? "apradh",
      },
    };
    setBlocks((prev) => [...prev, created]);
    setSelectedId(created.id);
    toast.success(`Added ${label} block`);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    setBlocks(arrayMove(blocks, oldIndex, newIndex).map((b, i) => ({ ...b, order: i + 1 })));
  };

  const updateBlockData = (key: string, value: unknown) => {
    if (!selectedBlock) return;
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === selectedBlock.id ? { ...b, data: { ...b.data, [key]: value } } : b,
      ),
    );
  };

  const handleSave = async () => {
    if (page) {
      await api.pages.save({ ...page, blocks });
      await qc.invalidateQueries({ queryKey: queryKeys.pages });
    }
    toast.success("Page layout saved");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Pages
          </Link>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Page Builder: {pageId === "home" ? "Homepage" : page?.title ?? pageId}
            </h1>
            <p className="text-xs text-muted-foreground">Drag blocks to reorder, click to configure.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setPreviewMode("desktop")}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                previewMode === "desktop" ? "bg-primary text-white" : "text-muted-foreground"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("mobile")}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                previewMode === "mobile" ? "bg-primary text-white" : "text-muted-foreground"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>
          <AdminButton onClick={handleSave}>
            <Save className="h-4 w-4" /> Save layout
          </AdminButton>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[260px_1fr_360px]">
        {/* Left: Block Library */}
        <AdminCard title="Block library" className="h-fit">
          <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
            {BLOCK_LIBRARY.map((b) => (
              <button
                key={b.type}
                type="button"
                onClick={() => addBlock(b.type, b.label)}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
              >
                <b.icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{b.label}</span>
              </button>
            ))}
          </div>
        </AdminCard>

        {/* Centre: Draggable Ordered List + Preview */}
        <div className="space-y-4">
          <AdminCard title={`Active blocks (${blocks.length})`}>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2.5">
                  {blocks.map((block) => (
                    <SortableBlockRow
                      key={block.id}
                      block={block}
                      selected={selectedId === block.id}
                      onSelect={() => setSelectedId(block.id)}
                      onRemove={() => {
                        setBlocks((prev) => prev.filter((x) => x.id !== block.id));
                        if (selectedId === block.id) setSelectedId(null);
                      }}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </AdminCard>

          <AdminCard title={`Layout preview (${previewMode})`}>
            <div
              className={`mx-auto rounded-xl border border-border bg-background p-4 transition-all ${
                previewMode === "mobile" ? "max-w-[360px]" : "w-full"
              }`}
            >
              <div className="space-y-2.5">
                {blocks.map((b) => (
                  <div key={b.id} className="rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2.5 text-xs">
                    <span className="font-bold text-primary uppercase">{b.type}</span>
                    <span className="ms-2 text-foreground">{String(b.data["title"] ?? "")}</span>
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>
        </div>

        {/* Right: Block Settings Drawer */}
        <AdminCard
          title="Block settings"
          action={
            selectedBlock && (
              <button onClick={() => setSelectedId(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )
          }
          className="h-fit xl:sticky xl:top-20"
        >
          {!selectedBlock ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              Click any block in the centre list to configure its settings.
            </p>
          ) : (
            <div className="space-y-3">
              <Field label="Block heading (Hindi)">
                <AdminInput
                  value={String(selectedBlock.data["title"] ?? "")}
                  onChange={(e) => updateBlockData("title", e.target.value)}
                />
              </Field>
              {selectedBlock.type === "category-block" && (
                <Field label="Category">
                  <AdminSelect
                    value={String(selectedBlock.data["categorySlug"] ?? "")}
                    onChange={(e) => updateBlockData("categorySlug", e.target.value)}
                  >
                    {categories.data?.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </AdminSelect>
                </Field>
              )}
              <Field label="Article limit">
                <AdminInput
                  type="number"
                  min={1}
                  max={20}
                  value={Number(selectedBlock.data["limit"] ?? 5)}
                  onChange={(e) => updateBlockData("limit", Number(e.target.value))}
                />
              </Field>
              <Field label="Layout style">
                <AdminSelect
                  value={String(selectedBlock.data["layout"] ?? "grid")}
                  onChange={(e) => updateBlockData("layout", e.target.value)}
                >
                  <option value="grid">Grid (3-4 columns)</option>
                  <option value="list">Compact list</option>
                  <option value="newsweek-3col">NewsWeek 3-column</option>
                </AdminSelect>
              </Field>
              {(selectedBlock.type === "custom-html" || selectedBlock.type === "rich-text") && (
                <Field label="Content / HTML">
                  <AdminTextarea
                    value={String(selectedBlock.data["html"] ?? "")}
                    onChange={(e) => updateBlockData("html", e.target.value)}
                    placeholder="Enter Hindi text or HTML..."
                  />
                </Field>
              )}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
