import { useState } from "react";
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
import { z } from "zod";
import { toast } from "sonner";
import { GripVertical, MapPin, PenLine, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys, useLocationTree, useLocations } from "@/hooks/use-api";
import { hindiToEnglishSlug } from "@/lib/slugify-hi";
import type { Location, LocationTreeNode, LocationType } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  Field,
  StatusBadge,
} from "@/components/admin-ui";

const locationSchema = z.object({
  name: z.string().min(2, "Hindi name is required"),
  slug: z.string().min(2, "English slug is required").regex(/^[a-z0-9-]+$/, "Use lowercase English letters/hyphens"),
});

function SortableZoneRow({
  zone,
  onEdit,
  onDelete,
}: {
  zone: LocationTreeNode;
  onEdit: (loc: Location) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: zone.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
          <GripVertical className="h-4 w-4" />
        </button>
        <MapPin className="h-4 w-4 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{zone.name}</p>
          <p className="text-[11px] text-muted-foreground">/{zone.slug} · Zone</p>
        </div>
        <StatusBadge status={zone.isActive ? "active" : "inactive"} />
        <button onClick={() => onEdit(zone)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
          <PenLine className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => onDelete(zone.id)} className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {zone.children.length > 0 && (
        <div className="mt-2.5 space-y-1.5 border-l-2 border-primary/30 pl-4 ml-2">
          {zone.children.map((area) => (
            <div key={area.id} className="flex items-center justify-between rounded-lg bg-card px-3 py-1.5 text-xs">
              <div>
                <span className="font-semibold text-foreground">{area.name}</span>
                <span className="ms-2 text-muted-foreground">/{area.slug}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={area.isActive ? "active" : "inactive"} />
                <button onClick={() => onEdit(area)} className="rounded p-1 text-muted-foreground hover:text-foreground">
                  <PenLine className="h-3 w-3" />
                </button>
                <button onClick={() => onDelete(area.id)} className="rounded p-1 text-muted-foreground hover:text-red-500">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminLocationsManager() {
  const tree = useLocationTree();
  const allLocations = useLocations();
  const qc = useQueryClient();
  const sensors = useSensors(useSensor(PointerSensor));

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<LocationType>("area");
  const [parentId, setParentId] = useState<string>("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const zones = (tree.data ?? []).filter((n) => n.type === "zone");
  const nearby = (tree.data ?? []).filter((n) => n.type === "nearby");

  const openNew = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setType("area");
    setParentId(zones[0]?.id ?? "");
    setIsActive(true);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (loc: Location) => {
    setEditingId(loc.id);
    setName(loc.name);
    setSlug(loc.slug);
    setType(loc.type);
    setParentId(loc.parentId ?? "");
    setIsActive(loc.isActive);
    setErrors({});
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = locationSchema.safeParse({ name, slug });
    if (!res.success) {
      const next: Record<string, string> = {};
      res.error.issues.forEach((i) => {
        next[String(i.path[0])] = i.message;
      });
      setErrors(next);
      return;
    }

    const payload: Location = {
      id: editingId ?? `loc-${Date.now()}`,
      name,
      slug,
      type,
      parentId: type === "area" ? parentId || null : null,
      order: (allLocations.data?.length ?? 0) + 1,
      isActive,
    };
    await api.locations.save(payload);
    await qc.invalidateQueries({ queryKey: queryKeys.locationTree });
    await qc.invalidateQueries({ queryKey: queryKeys.locations });
    toast.success(editingId ? "Location updated" : "Location added");
    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    await api.locations.remove(id);
    await qc.invalidateQueries({ queryKey: queryKeys.locationTree });
    await qc.invalidateQueries({ queryKey: queryKeys.locations });
    toast.success("Location removed");
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = zones.findIndex((z) => z.id === active.id);
    const newIndex = zones.findIndex((z) => z.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(zones, oldIndex, newIndex);
    await api.locations.reorder(reordered.map((z) => z.id));
    await qc.invalidateQueries({ queryKey: queryKeys.locationTree });
    toast.success("Zone order updated");
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Geography"
        title="Locations &amp; Mega Menu"
        description="Manage City > Zone > Area hierarchy, nearby areas, and preview the header mega dropdown."
        actions={
          <AdminButton onClick={openNew}>
            <Plus className="h-4 w-4" /> Add location
          </AdminButton>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        {/* Left: Tree view + Nearby group */}
        <div className="space-y-4">
          <AdminCard title="Jabalpur City > Zones > Areas (Drag zones to reorder)">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={zones.map((z) => z.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {zones.map((zone) => (
                    <SortableZoneRow
                      key={zone.id}
                      zone={zone}
                      onEdit={openEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </AdminCard>

          <AdminCard title="Nearby areas">
            <div className="space-y-2">
              {nearby.map((loc) => (
                <div key={loc.id} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs">
                  <div>
                    <span className="font-bold text-foreground">{loc.name}</span>
                    <span className="ms-2 text-muted-foreground">/{loc.slug}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={loc.isActive ? "active" : "inactive"} />
                    <button onClick={() => openEdit(loc)} className="rounded p-1 text-muted-foreground hover:text-foreground">
                      <PenLine className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(loc.id)} className="rounded p-1 text-muted-foreground hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>

        {/* Right: Live Mega Dropdown Preview */}
        <AdminCard title="Live Mega Dropdown Preview" className="h-fit xl:sticky xl:top-20">
          <div className="rounded-lg border border-t-2 border-border border-t-primary bg-background p-4 shadow-inner">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="w-full shrink-0 sm:w-36">
                <p className="mb-2 border-b-2 border-primary pb-1 font-display text-xs font-bold text-foreground">
                  नजदीकी क्षेत्र
                </p>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {nearby.filter((n) => n.isActive).map((n) => (
                    <li key={n.id} className="hover:text-primary">{n.name}</li>
                  ))}
                </ul>
              </div>
              <div className="flex-1">
                <p className="mb-2 border-b-2 border-primary pb-1 font-display text-xs font-bold text-foreground">
                  जबलपुर
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {zones.filter((z) => z.isActive).map((z) => (
                    <div key={z.id}>
                      <p className="mb-1 text-[11px] font-bold text-foreground">
                        {z.name.replace("जबलपुर ", "")}
                      </p>
                      <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                        {z.children.filter((a) => a.isActive).map((a) => (
                          <li key={a.id}>{a.name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Add / Edit Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setDialogOpen(false)}>
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">
                {editingId ? "Edit location" : "Add location"}
              </h2>
              <button type="button" onClick={() => setDialogOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-muted">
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
                placeholder="जैसे: विजय नगर"
              />
            </Field>
            <Field label="English slug" error={errors["slug"]}>
              <AdminInput value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="vijay-nagar" />
            </Field>
            <Field label="Type">
              <AdminSelect value={type} onChange={(e) => setType(e.target.value as LocationType)}>
                <option value="city">City</option>
                <option value="zone">Zone</option>
                <option value="area">Area</option>
                <option value="nearby">Nearby area</option>
              </AdminSelect>
            </Field>
            {type === "area" && (
              <Field label="Parent zone">
                <AdminSelect value={parentId} onChange={(e) => setParentId(e.target.value)}>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </AdminSelect>
              </Field>
            )}
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-primary" />
              Active (visible in navigation)
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <AdminButton type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit">Save location</AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
