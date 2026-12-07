import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { PenLine, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys, useCategories, useTags } from "@/hooks/use-api";
import { hindiToEnglishSlug } from "@/lib/slugify-hi";
import type { Category, Tag } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  EmptyAdmin,
  Field,
  StatusBadge,
} from "@/components/admin-ui";

const taxSchema = z.object({
  name: z.string().min(2, "Hindi name is required"),
  slug: z
    .string()
    .min(2, "English slug is required")
    .regex(/^[a-z0-9-]+$/, "Use lowercase English letters, numbers, or hyphens"),
});

export function AdminCategoriesManager() {
  const categories = useCategories();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [color, setColor] = useState("#dc2626");
  const [order, setOrder] = useState(1);
  const [showOnHome, setShowOnHome] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const list = categories.data ?? [];

  const openNew = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setColor("#dc2626");
    setOrder(list.length + 1);
    setShowOnHome(true);
    setErrors({});
    setOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setColor(cat.color);
    setOrder(cat.order);
    setShowOnHome(cat.showOnHome);
    setErrors({});
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = taxSchema.safeParse({ name, slug });
    if (!res.success) {
      const err: Record<string, string> = {};
      res.error.issues.forEach((i) => {
        err[String(i.path[0])] = i.message;
      });
      setErrors(err);
      return;
    }
    const duplicate = list.some((c) => c.slug === slug && c.id !== editingId);
    if (duplicate) {
      setErrors({ slug: "This slug is already used by another category" });
      return;
    }
    await api.categories.save({
      id: editingId ?? `cat-${Date.now()}`,
      name,
      slug,
      order,
      showOnHome,
      color,
    });
    await qc.invalidateQueries({ queryKey: queryKeys.categories });
    toast.success(editingId ? "Category updated" : "Category created");
    setOpen(false);
  };

  const handleDelete = async (id: string) => {
    await api.categories.remove(id);
    await qc.invalidateQueries({ queryKey: queryKeys.categories });
    toast.success("Category deleted");
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Categories"
        description="Manage news categories, Hindi labels, English URL slugs, order, and brand colors."
        actions={
          <AdminButton onClick={openNew}>
            <Plus className="h-4 w-4" /> Add category
          </AdminButton>
        }
      />

      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category (Hindi)</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Color</th>
                <th className="px-4 py-3">Home</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((cat) => (
                <tr key={cat.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 text-xs font-bold text-muted-foreground">#{cat.order}</td>
                  <td className="px-4 py-3 font-bold text-foreground">{cat.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">/{cat.slug}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="h-4 w-4 rounded-full border border-border" style={{ background: cat.color }} />
                      {cat.color}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={cat.showOnHome ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(cat)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                      <PenLine className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="ms-1 rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <EmptyAdmin title="No categories yet" />}
      </AdminCard>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">
                {editingId ? "Edit category" : "New category"}
              </h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <Field label="Hindi name" error={errors["name"]}>
              <AdminInput
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) setSlug(hindiToEnglishSlug(e.target.value));
                }}
                placeholder="जैसे: शिक्षा"
              />
            </Field>
            <Field label="English slug (unique)" error={errors["slug"]}>
              <AdminInput value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="shiksha" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Display order">
                <AdminInput type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} />
              </Field>
              <Field label="Badge color">
                <div className="flex items-center gap-2">
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-border bg-transparent" />
                  <AdminInput value={color} onChange={(e) => setColor(e.target.value)} />
                </div>
              </Field>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input type="checkbox" checked={showOnHome} onChange={(e) => setShowOnHome(e.target.checked)} className="accent-primary" />
              Show section on homepage
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton>
              <AdminButton type="submit">Save category</AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminTagsManager() {
  const tags = useTags();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const list = tags.data ?? [];

  const openNew = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setErrors({});
    setOpen(true);
  };

  const openEdit = (tag: Tag) => {
    setEditingId(tag.id);
    setName(tag.name);
    setSlug(tag.slug);
    setErrors({});
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = taxSchema.safeParse({ name, slug });
    if (!res.success) {
      const err: Record<string, string> = {};
      res.error.issues.forEach((i) => {
        err[String(i.path[0])] = i.message;
      });
      setErrors(err);
      return;
    }
    if (list.some((t) => t.slug === slug && t.id !== editingId)) {
      setErrors({ slug: "This tag slug already exists" });
      return;
    }
    await api.tags.save({ id: editingId ?? `tag-${Date.now()}`, name, slug });
    await qc.invalidateQueries({ queryKey: queryKeys.tags });
    toast.success(editingId ? "Tag updated" : "Tag created");
    setOpen(false);
  };

  const handleDelete = async (id: string) => {
    await api.tags.remove(id);
    await qc.invalidateQueries({ queryKey: queryKeys.tags });
    toast.success("Tag deleted");
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Tags"
        description="Organize stories by topics, events, and local landmarks."
        actions={
          <AdminButton onClick={openNew}>
            <Plus className="h-4 w-4" /> Add tag
          </AdminButton>
        }
      />
      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">Tag name (Hindi)</th>
                <th className="px-4 py-3">English slug</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((tag) => (
                <tr key={tag.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-semibold text-foreground">{tag.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">/tag/{tag.slug}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(tag)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                      <PenLine className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(tag.id)} className="ms-1 rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <EmptyAdmin title="No tags yet" />}
      </AdminCard>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">{editingId ? "Edit tag" : "New tag"}</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <Field label="Hindi name" error={errors["name"]}>
              <AdminInput
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) setSlug(hindiToEnglishSlug(e.target.value));
                }}
                placeholder="जैसे: स्मार्ट सिटी"
              />
            </Field>
            <Field label="English slug (unique)" error={errors["slug"]}>
              <AdminInput value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="smart-city" />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton>
              <AdminButton type="submit">Save tag</AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
