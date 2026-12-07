import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, FolderOpen, ImagePlus, Search, Trash2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { queryKeys, useMedia } from "@/hooks/use-api";
import type { MediaItem } from "@/types";
import { AdminButton, AdminCard, AdminInput, AdminPageHeader, AdminSelect, EmptyAdmin, Field, LoadingRows } from "@/components/admin-ui";

const FOLDERS: Array<{ value: "all" | MediaItem["folder"]; label: string }> = [
  { value: "all", label: "All folders" },
  { value: "news", label: "News" },
  { value: "banners", label: "Banners" },
  { value: "logos", label: "Logos" },
  { value: "web-stories", label: "Web Stories" },
];

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
}) {
  const media = useMedia();
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState<"all" | MediaItem["folder"]>("all");
  const qc = useQueryClient();

  if (!open) return null;

  const items = (media.data ?? []).filter((m) => {
    if (folder !== "all" && m.folder !== folder) return false;
    if (search && !`${m.filename} ${m.alt}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleQuickUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const created: MediaItem = {
      id: `med-${Date.now()}`,
      url,
      filename: file.name,
      folder: "news",
      alt: file.name.replace(/\.[^.]+$/, ""),
      caption: "",
      size: `${Math.max(12, Math.round(file.size / 1024))} KB`,
      dimensions: "1200 × 800",
      uploadedAt: new Date().toISOString(),
      usedInCount: 0,
    };
    await api.media.add(created);
    await qc.invalidateQueries({ queryKey: queryKeys.media });
    toast.success("Image uploaded to Media Library");
    onSelect(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Select from Media Library</h2>
            <p className="text-xs text-muted-foreground">Pick an existing asset or upload a new image.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <AdminInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search media..." className="pl-9" />
          </div>
          <AdminSelect value={folder} onChange={(e) => setFolder(e.target.value as "all" | MediaItem["folder"])} className="w-40">
            {FOLDERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </AdminSelect>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            <UploadCloud className="h-4 w-4" />
            Upload
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleQuickUpload(e.target.files)} />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="group overflow-hidden rounded-xl border border-border bg-background text-left transition-all hover:border-primary hover:ring-2 hover:ring-primary/25"
              >
                <div className="aspect-video overflow-hidden bg-muted">
                  <img src={item.url} alt={item.alt} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold text-foreground">{item.filename}</p>
                  <p className="text-[10px] text-muted-foreground">{item.dimensions} · {item.size}</p>
                </div>
              </button>
            ))}
          </div>
          {items.length === 0 && <EmptyAdmin title="No matching media" description="Try another folder or upload a new image." />}
        </div>
      </div>
    </div>
  );
}

export function AdminMediaLibrary() {
  const media = useMedia();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState<"all" | MediaItem["folder"]>("all");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const items = (media.data ?? []).filter((m) => {
    if (folder !== "all" && m.folder !== folder) return false;
    if (search && !`${m.filename} ${m.alt} ${m.caption}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      const created: MediaItem = {
        id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url: URL.createObjectURL(file),
        filename: file.name,
        folder: folder === "all" ? "news" : folder,
        alt: file.name.replace(/\.[^.]+$/, ""),
        caption: "",
        size: `${Math.max(12, Math.round(file.size / 1024))} KB`,
        dimensions: "1200 × 800",
        uploadedAt: new Date().toISOString(),
        usedInCount: 0,
      };
      await api.media.add(created);
      setSelected(created);
    }
    await qc.invalidateQueries({ queryKey: queryKeys.media });
    toast.success(`${files.length} file(s) uploaded`);
  };

  const handleSaveDetails = async () => {
    if (!selected) return;
    await api.media.update(selected);
    await qc.invalidateQueries({ queryKey: queryKeys.media });
    toast.success("Media metadata updated");
  };

  const handleDelete = async (id: string) => {
    await api.media.remove(id);
    if (selected?.id === id) setSelected(null);
    await qc.invalidateQueries({ queryKey: queryKeys.media });
    toast.success("Media deleted");
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Assets"
        title="Media Library"
        description="Drag & drop images, organize folders, and manage Hindi alt text & captions."
        actions={
          <AdminButton onClick={() => fileInputRef.current?.click()}>
            <ImagePlus className="h-4 w-4" /> Upload media
          </AdminButton>
        }
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Drag and drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`mb-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver ? "border-primary bg-primary/10" : "border-border bg-card/50"
        }`}
      >
        <UploadCloud className="mb-2 h-7 w-7 text-primary" />
        <p className="text-sm font-semibold text-foreground">Drag &amp; drop images here to upload</p>
        <p className="text-xs text-muted-foreground">PNG, JPG, WEBP up to 10MB</p>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <AdminInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by filename or alt text..." className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FOLDERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFolder(f.value)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                folder === f.value ? "bg-primary text-white" : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div>
          {media.isLoading ? (
            <LoadingRows count={4} />
          ) : items.length === 0 ? (
            <EmptyAdmin title="No media found" description="Upload images or clear your search filter." />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => {
                const isSelected = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                      isSelected ? "border-primary ring-2 ring-primary/30" : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <div className="aspect-video overflow-hidden bg-muted">
                      <img src={item.url} alt={item.alt} className="h-full w-full object-cover" />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-foreground">{item.filename}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {item.folder} · {item.size}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <AdminCard title="Asset details" className="h-fit xl:sticky xl:top-20">
          {!selected ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              Select an image from the grid to view or edit its details.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-lg border border-border">
                <img src={selected.url} alt={selected.alt} className="aspect-video w-full object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-2.5 text-[11px]">
                <div>
                  <span className="text-muted-foreground">Dimensions:</span>
                  <p className="font-semibold text-foreground">{selected.dimensions}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">File size:</span>
                  <p className="font-semibold text-foreground">{selected.size}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Usage:</span>
                  <p className="font-semibold text-foreground">Used in {selected.usedInCount} article(s)</p>
                </div>
              </div>
              <Field label="Alt text (Hindi)">
                <AdminInput
                  value={selected.alt}
                  onChange={(e) => setSelected({ ...selected, alt: e.target.value })}
                />
              </Field>
              <Field label="Caption">
                <AdminInput
                  value={selected.caption}
                  onChange={(e) => setSelected({ ...selected, caption: e.target.value })}
                />
              </Field>
              <div className="flex gap-2 pt-2">
                <AdminButton onClick={handleSaveDetails} className="flex-1">
                  Save details
                </AdminButton>
                <AdminButton variant="danger" onClick={() => handleDelete(selected.id)} aria-label="Delete asset">
                  <Trash2 className="h-4 w-4" />
                </AdminButton>
              </div>
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
