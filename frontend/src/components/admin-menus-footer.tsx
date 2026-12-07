import { useEffect, useState } from "react";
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
import { ExternalLink, GripVertical, Plus, Save, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys, useCategories, useLayout, usePages } from "@/hooks/use-api";
import type { FooterConfig, MenuItem, MenuItemType } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  AdminTextarea,
  Field,
} from "@/components/admin-ui";
import { Logo } from "@/components/logo";

function SortableMenuItem({
  item,
  onToggleActive,
  onToggleNewTab,
  onRemove,
  onAddChild,
}: {
  item: MenuItem;
  onToggleActive: (id: string) => void;
  onToggleNewTab: (id: string) => void;
  onRemove: (id: string) => void;
  onAddChild: (parentId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className="rounded-xl border border-border bg-background p-3">
      <div className="flex flex-wrap items-center gap-3">
        <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{item.label}</p>
          <p className="text-[11px] text-muted-foreground">
            Type: <span className="font-semibold text-primary">{item.type}</span>
            {item.url ? ` · ${item.url}` : ""}
          </p>
        </div>

        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={item.isActive} onChange={() => onToggleActive(item.id)} className="accent-primary" />
          Active
        </label>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={item.openInNewTab} onChange={() => onToggleNewTab(item.id)} className="accent-primary" />
          New tab
        </label>
        <button type="button" onClick={() => onAddChild(item.id)} className="rounded border border-border px-2 py-1 text-[11px] font-semibold hover:bg-muted">
          + Sub-item
        </button>
        <button type="button" onClick={() => onRemove(item.id)} className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {item.children.length > 0 && (
        <div className="mt-2.5 space-y-1.5 border-l-2 border-primary/30 pl-4 ml-3">
          {item.children.map((child) => (
            <div key={child.id} className="flex items-center justify-between rounded-lg bg-card px-3 py-1.5 text-xs">
              <span>
                <strong className="text-foreground">{child.label}</strong>
                <span className="ms-2 text-muted-foreground">({child.type})</span>
              </span>
              <button type="button" onClick={() => onRemove(child.id)} className="text-muted-foreground hover:text-red-500">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminMenuManager() {
  const layout = useLayout();
  const categories = useCategories();
  const pages = usePages();
  const qc = useQueryClient();
  const sensors = useSensors(useSensor(PointerSensor));

  const [tab, setTab] = useState<"header" | "footer">("header");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState<MenuItemType>("category");
  const [newUrl, setNewUrl] = useState("");
  const [newRefId, setNewRefId] = useState("");

  useEffect(() => {
    if (!layout.data) return;
    if (tab === "header") {
      setItems(layout.data.headerMenu.items);
    } else {
      setItems(layout.data.footer.columns.flatMap((c) => c.links));
    }
  }, [layout.data, tab]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    setItems(arrayMove(items, oldIndex, newIndex).map((it, idx) => ({ ...it, order: idx + 1 })));
  };

  const handleAddItem = () => {
    if (!newLabel.trim()) {
      toast.error("Menu label is required");
      return;
    }
    const created: MenuItem = {
      id: `nav-${Date.now()}`,
      label: newLabel.trim(),
      type: newType,
      refId: newType === "category" || newType === "page" ? newRefId || null : null,
      url: newType === "custom-link" ? newUrl || "/" : null,
      order: items.length + 1,
      isActive: true,
      openInNewTab: false,
      children: [],
    };
    setItems((prev) => [...prev, created]);
    setNewLabel("");
    setNewUrl("");
    toast.success("Menu item added");
  };

  const handleSave = async () => {
    if (tab === "header") {
      await api.layout.updateHeaderMenu(items);
    } else if (layout.data) {
      await api.layout.updateFooter({
        ...layout.data.footer,
        columns: [{ title: "मुख्य लिंक", links: items }],
      });
    }
    await qc.invalidateQueries({ queryKey: queryKeys.layout });
    toast.success(`${tab === "header" ? "Header" : "Footer"} menu saved`);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Navigation"
        title="Menu Manager"
        description="Reorder navigation items, configure mega-menus, and preview the live navbar."
        actions={
          <AdminButton onClick={handleSave}>
            <Save className="h-4 w-4" /> Save menu
          </AdminButton>
        }
      />

      {/* Live Navbar Preview */}
      <AdminCard title="Live Navbar Preview">
        <div className="rounded-lg border border-border bg-background px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
            <Logo size="sm" />
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-foreground">
              {items.filter((i) => i.isActive).map((item) => (
                <span key={item.id} className="inline-flex items-center gap-1 hover:text-primary">
                  {item.label}
                  {item.openInNewTab && <ExternalLink className="h-3 w-3 text-muted-foreground" />}
                </span>
              ))}
            </div>
            <span className="rounded bg-primary px-2.5 py-1 text-[10px] font-bold text-white">लाइव TV</span>
          </div>
        </div>
      </AdminCard>

      <div className="flex gap-2">
        {(["header", "footer"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-xs font-bold capitalize ${
              tab === t ? "bg-primary text-white" : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {t} Menu
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_360px]">
        <AdminCard title="Menu Items (Drag to reorder)">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2.5">
                {items.map((item) => (
                  <SortableMenuItem
                    key={item.id}
                    item={item}
                    onToggleActive={(id) =>
                      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, isActive: !x.isActive } : x)))
                    }
                    onToggleNewTab={(id) =>
                      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, openInNewTab: !x.openInNewTab } : x)))
                    }
                    onRemove={(id) =>
                      setItems((prev) =>
                        prev
                          .filter((x) => x.id !== id)
                          .map((x) => ({ ...x, children: x.children.filter((c) => c.id !== id) })),
                      )
                    }
                    onAddChild={(parentId) => {
                      const label = window.prompt("Sub-item label (Hindi):");
                      if (!label) return;
                      setItems((prev) =>
                        prev.map((x) =>
                          x.id === parentId
                            ? {
                                ...x,
                                children: [
                                  ...x.children,
                                  {
                                    id: `sub-${Date.now()}`,
                                    label,
                                    type: "custom-link",
                                    refId: null,
                                    url: "/",
                                    order: x.children.length + 1,
                                    isActive: true,
                                    openInNewTab: false,
                                    children: [],
                                  },
                                ],
                              }
                            : x,
                        ),
                      );
                    }}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </AdminCard>

        <AdminCard title="Add menu item" className="h-fit">
          <div className="space-y-3">
            <Field label="Label (Hindi)">
              <AdminInput value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="जैसे: शिक्षा" />
            </Field>
            <Field label="Item type">
              <AdminSelect value={newType} onChange={(e) => setNewType(e.target.value as MenuItemType)}>
                <option value="category">Category</option>
                <option value="location-mega">Location mega-menu</option>
                <option value="page">Page</option>
                <option value="custom-link">Custom link</option>
              </AdminSelect>
            </Field>
            {newType === "category" && (
              <Field label="Select category">
                <AdminSelect value={newRefId} onChange={(e) => setNewRefId(e.target.value)}>
                  <option value="">Choose category</option>
                  {categories.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </AdminSelect>
              </Field>
            )}
            {newType === "page" && (
              <Field label="Select page">
                <AdminSelect value={newRefId} onChange={(e) => setNewRefId(e.target.value)}>
                  <option value="">Choose page</option>
                  {pages.data?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </AdminSelect>
              </Field>
            )}
            {newType === "custom-link" && (
              <Field label="URL">
                <AdminInput value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="/videos or https://..." />
              </Field>
            )}
            <AdminButton type="button" onClick={handleAddItem} className="w-full">
              <Plus className="h-4 w-4" /> Add item
            </AdminButton>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}

export function AdminFooterSettings() {
  const layout = useLayout();
  const qc = useQueryClient();
  const [footer, setFooter] = useState<FooterConfig>({
    aboutText: "",
    columns: [],
    social: { facebook: "", instagram: "", youtube: "", x: "" },
    contact: { phone: "", email: "" },
    copyright: "© जबलपुर ब्रेकिंग",
  });

  useEffect(() => {
    if (layout.data?.footer) {
      setFooter(structuredClone(layout.data.footer));
    }
  }, [layout.data]);

  const handleSave = async () => {
    await api.layout.updateFooter(footer);
    await qc.invalidateQueries({ queryKey: queryKeys.layout });
    toast.success("Footer settings saved");
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Layout"
        title="Footer Settings"
        description="Configure about text, link columns, social links, contact info, and copyright."
        actions={
          <AdminButton onClick={handleSave}>
            <Save className="h-4 w-4" /> Save footer
          </AdminButton>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <AdminCard title="About &amp; Copyright">
            <div className="space-y-3">
              <Field label="About text (Hindi)">
                <AdminTextarea
                  value={footer.aboutText}
                  onChange={(e) => setFooter({ ...footer, aboutText: e.target.value })}
                />
              </Field>
              <Field label="Copyright line">
                <AdminInput
                  value={footer.copyright}
                  onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
                />
              </Field>
            </div>
          </AdminCard>

          <AdminCard
            title="Link Columns"
            action={
              <AdminButton
                type="button"
                variant="secondary"
                className="h-8 px-2.5 text-xs"
                onClick={() =>
                  setFooter({
                    ...footer,
                    columns: [...footer.columns, { title: "नया कॉलम", links: [] }],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add column
              </AdminButton>
            }
          >
            <div className="space-y-4">
              {footer.columns.map((col, colIdx) => (
                <div key={colIdx} className="rounded-xl border border-border bg-background p-3 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <AdminInput
                      value={col.title}
                      onChange={(e) => {
                        const cols = [...footer.columns];
                        cols[colIdx] = { ...col, title: e.target.value };
                        setFooter({ ...footer, columns: cols });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFooter({
                          ...footer,
                          columns: footer.columns.filter((_, i) => i !== colIdx),
                        })
                      }
                      className="rounded p-2 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {col.links.map((lnk, lIdx) => (
                    <div key={lnk.id} className="flex gap-2">
                      <AdminInput
                        value={lnk.label}
                        onChange={(e) => {
                          const cols = [...footer.columns];
                          const links = [...col.links];
                          links[lIdx] = { ...lnk, label: e.target.value };
                          cols[colIdx] = { ...col, links };
                          setFooter({ ...footer, columns: cols });
                        }}
                        placeholder="Link label"
                      />
                      <AdminInput
                        value={lnk.url ?? ""}
                        onChange={(e) => {
                          const cols = [...footer.columns];
                          const links = [...col.links];
                          links[lIdx] = { ...lnk, url: e.target.value };
                          cols[colIdx] = { ...col, links };
                          setFooter({ ...footer, columns: cols });
                        }}
                        placeholder="/path"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const cols = [...footer.columns];
                      cols[colIdx] = {
                        ...col,
                        links: [
                          ...col.links,
                          {
                            id: `fl-${Date.now()}`,
                            label: "नया लिंक",
                            type: "custom-link",
                            refId: null,
                            url: "/",
                            order: col.links.length + 1,
                            isActive: true,
                            openInNewTab: false,
                            children: [],
                          },
                        ],
                      };
                      setFooter({ ...footer, columns: cols });
                    }}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    + Add link
                  </button>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard title="Contact &amp; Social">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Phone">
                <AdminInput
                  value={footer.contact.phone ?? ""}
                  onChange={(e) =>
                    setFooter({ ...footer, contact: { ...footer.contact, phone: e.target.value } })
                  }
                  placeholder="+91 98765 43210"
                />
              </Field>
              <Field label="Email">
                <AdminInput
                  value={footer.contact.email ?? ""}
                  onChange={(e) =>
                    setFooter({ ...footer, contact: { ...footer.contact, email: e.target.value } })
                  }
                  placeholder="desk@jabalpurbreaking.com"
                />
              </Field>
              <Field label="YouTube">
                <AdminInput
                  value={footer.social.youtube ?? ""}
                  onChange={(e) =>
                    setFooter({ ...footer, social: { ...footer.social, youtube: e.target.value } })
                  }
                />
              </Field>
              <Field label="Instagram">
                <AdminInput
                  value={footer.social.instagram ?? ""}
                  onChange={(e) =>
                    setFooter({ ...footer, social: { ...footer.social, instagram: e.target.value } })
                  }
                />
              </Field>
            </div>
          </AdminCard>
        </div>

        {/* Live Footer Preview */}
        <AdminCard title="Live Footer Preview" className="h-fit xl:sticky xl:top-20">
          <div className="rounded-xl border border-border bg-[#0f0f12] p-5 text-white">
            <Logo size="sm" />
            <p className="mt-3 text-xs text-slate-400">{footer.aboutText || "About text..."}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              {footer.columns.map((col, idx) => (
                <div key={idx}>
                  <p className="text-xs font-bold uppercase text-red-400">{col.title}</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-300">
                    {col.links.map((l) => (
                      <li key={l.id}>{l.label}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-white/10 pt-3 text-[11px] text-slate-500">
              {footer.copyright}
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
