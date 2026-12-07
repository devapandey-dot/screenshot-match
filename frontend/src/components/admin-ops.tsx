import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Save, Search, Trash2, Upload, UserPlus, X } from "lucide-react";
import { api } from "@/lib/api";
import {
  queryKeys,
  useAdminUsers,
  useAds,
  useAuditLogs,
  useRedirects,
  useSettings,
} from "@/hooks/use-api";
import type { AdminRole, AdminUser, AdSlotConfig, RedirectRule, SiteSettings } from "@/types";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  AdminTextarea,
  EmptyAdmin,
  Field,
  StatusBadge,
} from "@/components/admin-ui";

/* -------------------------------------------------------------------------- */
/*                                 REDIRECTS                                  */
/* -------------------------------------------------------------------------- */

const redirectSchema = z.object({
  from: z.string().startsWith("/", "Source path must start with /"),
  to: z.string().min(1, "Destination URL is required"),
});

export function AdminRedirectsManager() {
  const redirects = useRedirects();
  const qc = useQueryClient();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState<301 | 302>(301);
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState("/old-slug,/new-slug,301");
  const [error, setError] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = redirectSchema.safeParse({ from, to });
    if (!res.success) {
      setError(res.error.issues[0]?.message ?? "Invalid redirect");
      return;
    }
    setError("");
    const rule: RedirectRule = {
      id: `red-${Date.now()}`,
      from,
      to,
      type,
      hits: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await api.redirects.save(rule);
    await qc.invalidateQueries({ queryKey: queryKeys.redirects });
    setFrom("");
    setTo("");
    toast.success("Redirect rule added");
  };

  const handleCsvImport = async () => {
    const lines = csvText.split("\n").map((l) => l.trim()).filter(Boolean);
    const rules: RedirectRule[] = lines.map((line, i) => {
      const [f = "/old", t = "/", code = "301"] = line.split(",").map((s) => s.trim());
      return {
        id: `red-csv-${Date.now()}-${i}`,
        from: f,
        to: t,
        type: code === "302" ? 302 : 301,
        hits: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
    });
    await api.redirects.importMany(rules);
    await qc.invalidateQueries({ queryKey: queryKeys.redirects });
    setCsvOpen(false);
    toast.success(`Imported ${rules.length} redirect(s)`);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="SEO &amp; Traffic"
        title="Redirects"
        description="Manage 301/302 URL forwarding rules and bulk CSV imports."
        actions={
          <AdminButton variant="secondary" onClick={() => setCsvOpen(true)}>
            <Upload className="h-4 w-4" /> CSV import
          </AdminButton>
        }
      />

      <AdminCard title="Add redirect rule">
        <form onSubmit={handleAdd} className="grid gap-3 md:grid-cols-[1fr_1fr_120px_auto]">
          <AdminInput value={from} onChange={(e) => setFrom(e.target.value)} placeholder="/old-url-slug" />
          <AdminInput value={to} onChange={(e) => setTo(e.target.value)} placeholder="/news/new-url-slug" />
          <AdminSelect value={type} onChange={(e) => setType(Number(e.target.value) as 301 | 302)}>
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </AdminSelect>
          <AdminButton type="submit">
            <Plus className="h-4 w-4" /> Add
          </AdminButton>
        </form>
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      </AdminCard>

      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">To</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Hits</th>
                <th className="px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody>
              {(redirects.data ?? []).map((rule) => (
                <tr key={rule.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-foreground">{rule.from}</td>
                  <td className="px-4 py-3 font-mono text-xs text-primary">{rule.to}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-bold text-foreground">
                      {rule.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{rule.hits.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={async () => {
                        await api.redirects.remove(rule.id);
                        await qc.invalidateQueries({ queryKey: queryKeys.redirects });
                        toast.success("Redirect removed");
                      }}
                      className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {csvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setCsvOpen(false)}>
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">Import Redirects CSV</h2>
              <button onClick={() => setCsvOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <Field label="Paste CSV rows (from,to,301|302)">
              <AdminTextarea value={csvText} onChange={(e) => setCsvText(e.target.value)} className="min-h-32 font-mono text-xs" />
            </Field>
            <div className="flex justify-end gap-2">
              <AdminButton variant="secondary" onClick={() => setCsvOpen(false)}>Cancel</AdminButton>
              <AdminButton onClick={handleCsvImport}>Import rules</AdminButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    ADS                                     */
/* -------------------------------------------------------------------------- */

export function AdminAdsManager() {
  const ads = useAds();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slot, setSlot] = useState<AdSlotConfig["slot"]>("header");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1557838923-2985c318be48?auto=format&fit=crop&w=1200&q=80");
  const [targetUrl, setTargetUrl] = useState("https://jabalpurbreaking.com");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2026-12-31");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.ads.save({
      id: `ad-${Date.now()}`,
      name,
      slot,
      imageUrl,
      targetUrl,
      startDate,
      endDate,
      isActive: true,
      impressions: 0,
      clicks: 0,
    });
    await qc.invalidateQueries({ queryKey: queryKeys.ads });
    setOpen(false);
    setName("");
    toast.success("Ad campaign created");
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Monetization"
        title="Ad Slots"
        description="Manage header, sidebar, in-article, and footer ad placements."
        actions={
          <AdminButton onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> New ad campaign
          </AdminButton>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {(ads.data ?? []).map((ad) => (
          <AdminCard key={ad.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-extrabold uppercase text-primary">
                  {ad.slot}
                </span>
                <h3 className="mt-1 text-sm font-bold text-foreground">{ad.name}</h3>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.ads.save({ ...ad, isActive: !ad.isActive });
                  await qc.invalidateQueries({ queryKey: queryKeys.ads });
                  toast.success(`Ad ${ad.isActive ? "paused" : "activated"}`);
                }}
              >
                <StatusBadge status={ad.isActive ? "active" : "inactive"} />
              </button>
            </div>
            <img src={ad.imageUrl} alt={ad.name} className="h-28 w-full rounded-lg object-cover" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{ad.startDate} → {ad.endDate}</span>
              <span>{ad.impressions.toLocaleString()} views · {ad.clicks} clicks</span>
            </div>
          </AdminCard>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={handleCreate} className="w-full max-w-md space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">New Ad Slot Campaign</h2>
              <button type="button" onClick={() => setOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <Field label="Campaign name"><AdminInput value={name} onChange={(e) => setName(e.target.value)} required /></Field>
            <Field label="Slot">
              <AdminSelect value={slot} onChange={(e) => setSlot(e.target.value as AdSlotConfig["slot"])}>
                <option value="header">Header</option>
                <option value="sidebar">Sidebar</option>
                <option value="in-article">In-article</option>
                <option value="footer">Footer</option>
              </AdminSelect>
            </Field>
            <Field label="Banner image URL"><AdminInput value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} /></Field>
            <Field label="Destination link"><AdminInput value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start date"><AdminInput type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></Field>
              <Field label="End date"><AdminInput type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton>
              <AdminButton type="submit">Create campaign</AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   USERS                                    */
/* -------------------------------------------------------------------------- */

export function AdminUsersManager() {
  const users = useAdminUsers();
  const qc = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("reporter");

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const newUser: AdminUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role,
      status: "invited",
      avatarInitials: name.slice(0, 2).toUpperCase(),
      lastActive: "Invited just now",
      articlesCount: 0,
    };
    await api.users.save(newUser);
    await qc.invalidateQueries({ queryKey: queryKeys.adminUsers });
    setInviteOpen(false);
    setName("");
    setEmail("");
    toast.success(`Invitation sent to ${email}`);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Team"
        title="Users &amp; Permissions"
        description="Manage newsroom staff, invite reporters, and review role permissions."
        actions={
          <AdminButton onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" /> Invite teammate
          </AdminButton>
        }
      />

      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">Staff member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3">Last active</th>
              </tr>
            </thead>
            <tbody>
              {(users.data ?? []).map((u) => (
                <tr key={u.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                        {u.avatarInitials}
                      </span>
                      <div>
                        <p className="font-bold text-foreground">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-primary/15 px-2 py-0.5 text-xs font-bold uppercase text-primary">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{u.articlesCount}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{u.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      <AdminCard title="Role Permissions Summary">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th className="pb-2">Capability</th>
                <th className="pb-2">Reporter</th>
                <th className="pb-2">Editor</th>
                <th className="pb-2">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {[
                ["Create & edit own drafts", "Yes", "Yes", "Yes"],
                ["Submit articles for review", "Yes", "Yes", "Yes"],
                ["Publish / unpublish any article", "—", "Yes", "Yes"],
                ["Manage categories, tags, locations, menus & pages", "—", "Yes", "Yes"],
                ["Manage redirects, ads, users, settings & audit log", "—", "—", "Yes"],
              ].map(([cap, rep, ed, adm]) => (
                <tr key={cap}>
                  <td className="py-2 font-medium text-foreground">{cap}</td>
                  <td className="py-2 text-muted-foreground">{rep}</td>
                  <td className="py-2 text-muted-foreground">{ed}</td>
                  <td className="py-2 font-bold text-primary">{adm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setInviteOpen(false)}>
          <form onSubmit={handleInvite} className="w-full max-w-md space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">Invite teammate</h2>
              <button type="button" onClick={() => setInviteOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <Field label="Full name"><AdminInput value={name} onChange={(e) => setName(e.target.value)} required /></Field>
            <Field label="Work email"><AdminInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
            <Field label="Role">
              <AdminSelect value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
                <option value="reporter">Reporter</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </AdminSelect>
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton type="button" variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</AdminButton>
              <AdminButton type="submit">Send invite</AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  SETTINGS                                  */
/* -------------------------------------------------------------------------- */

export function AdminSettingsManager() {
  const settingsQuery = useSettings();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"general" | "theme" | "seo" | "social" | "analytics" | "notifications">("general");
  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (settingsQuery.data) setForm(structuredClone(settingsQuery.data));
  }, [settingsQuery.data]);

  if (!form) return null;

  const handleSave = async () => {
    await api.settings.update(form);
    await qc.invalidateQueries({ queryKey: queryKeys.settings });
    toast.success("Site settings saved");
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Configure branding, red theme colors, fonts, SEO defaults, analytics, and push alerts."
        actions={
          <AdminButton onClick={handleSave}>
            <Save className="h-4 w-4" /> Save settings
          </AdminButton>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "general", label: "General" },
            { id: "theme", label: "Theme" },
            { id: "seo", label: "SEO defaults" },
            { id: "social", label: "Social" },
            { id: "analytics", label: "Analytics IDs" },
            { id: "notifications", label: "Notifications" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === t.id ? "bg-primary text-white" : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <AdminCard title="General Branding">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Site name (Hindi)">
              <AdminInput value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
            </Field>
            <Field label="Logo URL">
              <AdminInput value={form.logo ?? "/logo.png"} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
            </Field>
          </div>
        </AdminCard>
      )}

      {tab === "theme" && (
        <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
          <AdminCard title="Theme Colors &amp; Typography">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary Red Accent">
                <div className="flex items-center gap-2">
                  <input type="color" value={form.theme.primary} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primary: e.target.value } })} className="h-10 w-12 cursor-pointer rounded border border-border bg-transparent" />
                  <AdminInput value={form.theme.primary} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primary: e.target.value } })} />
                </div>
              </Field>
              <Field label="Primary Dark Red">
                <div className="flex items-center gap-2">
                  <input type="color" value={form.theme.primaryDark} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primaryDark: e.target.value } })} className="h-10 w-12 cursor-pointer rounded border border-border bg-transparent" />
                  <AdminInput value={form.theme.primaryDark} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primaryDark: e.target.value } })} />
                </div>
              </Field>
              <Field label="Hindi Body Font">
                <AdminSelect value={form.font ?? "Mukta"} onChange={(e) => setForm({ ...form, font: e.target.value as SiteSettings["font"] })}>
                  <option value="Mukta">Mukta (Recommended)</option>
                  <option value="Noto Sans Devanagari">Noto Sans Devanagari</option>
                  <option value="Hind">Hind</option>
                </AdminSelect>
              </Field>
            </div>
          </AdminCard>

          <AdminCard title="Live Brand Preview">
            <div className="rounded-xl border border-border bg-background p-4 space-y-3">
              <div className="rounded px-3 py-1.5 text-xs font-bold text-white" style={{ background: form.theme.primary }}>
                ब्रेकिंग घोषणा: जबलपुर की ताज़ा खबरें लाइव
              </div>
              <p className="font-display text-lg font-bold text-foreground">{form.siteName}</p>
              <button type="button" className="rounded px-3 py-1.5 text-xs font-bold text-white" style={{ background: form.theme.primaryDark }}>
                लाइव टीवी देखें
              </button>
            </div>
          </AdminCard>
        </div>
      )}

      {tab === "seo" && (
        <AdminCard title="Default SEO Metadata">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Default Meta Title">
              <AdminInput
                value={form.defaultSEO.metaTitle}
                onChange={(e) => setForm({ ...form, defaultSEO: { ...form.defaultSEO, metaTitle: e.target.value } })}
              />
            </Field>
            <Field label="Default Focus Keyword">
              <AdminInput
                value={form.defaultSEO.focusKeyword}
                onChange={(e) => setForm({ ...form, defaultSEO: { ...form.defaultSEO, focusKeyword: e.target.value } })}
              />
            </Field>
            <Field label="Default Meta Description">
              <AdminTextarea
                value={form.defaultSEO.metaDescription}
                onChange={(e) => setForm({ ...form, defaultSEO: { ...form.defaultSEO, metaDescription: e.target.value } })}
              />
            </Field>
          </div>
        </AdminCard>
      )}

      {tab === "social" && (
        <AdminCard title="Social Profiles">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Facebook URL"><AdminInput value={form.social.facebook ?? ""} onChange={(e) => setForm({ ...form, social: { ...form.social, facebook: e.target.value } })} /></Field>
            <Field label="Instagram URL"><AdminInput value={form.social.instagram ?? ""} onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })} /></Field>
            <Field label="YouTube URL"><AdminInput value={form.social.youtube ?? ""} onChange={(e) => setForm({ ...form, social: { ...form.social, youtube: e.target.value } })} /></Field>
            <Field label="X / Twitter URL"><AdminInput value={form.social.x ?? ""} onChange={(e) => setForm({ ...form, social: { ...form.social, x: e.target.value } })} /></Field>
          </div>
        </AdminCard>
      )}

      {tab === "analytics" && (
        <AdminCard title="Analytics &amp; Tracking IDs">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Google Analytics (GA4)"><AdminInput value={form.analytics?.gaId ?? "G-JBNEWS2026"} onChange={(e) => setForm({ ...form, analytics: { gaId: e.target.value, gtmId: form.analytics?.gtmId ?? "", metaPixelId: form.analytics?.metaPixelId ?? "" } })} /></Field>
            <Field label="Google Tag Manager"><AdminInput value={form.analytics?.gtmId ?? "GTM-JBP01"} onChange={(e) => setForm({ ...form, analytics: { gaId: form.analytics?.gaId ?? "", gtmId: e.target.value, metaPixelId: form.analytics?.metaPixelId ?? "" } })} /></Field>
            <Field label="Meta Pixel ID"><AdminInput value={form.analytics?.metaPixelId ?? ""} onChange={(e) => setForm({ ...form, analytics: { gaId: form.analytics?.gaId ?? "", gtmId: form.analytics?.gtmId ?? "", metaPixelId: e.target.value } })} /></Field>
          </div>
        </AdminCard>
      )}

      {tab === "notifications" && (
        <AdminCard title="Push Notifications">
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.notifications?.pushEnabled ?? true}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notifications: {
                      pushEnabled: e.target.checked,
                      breakingPushAuto: form.notifications?.breakingPushAuto ?? true,
                      digestEmail: form.notifications?.digestEmail ?? "desk@jabalpurbreaking.com",
                    },
                  })
                }
                className="accent-primary"
              />
              Enable web push notifications for breaking news
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.notifications?.breakingPushAuto ?? true}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notifications: {
                      pushEnabled: form.notifications?.pushEnabled ?? true,
                      breakingPushAuto: e.target.checked,
                      digestEmail: form.notifications?.digestEmail ?? "desk@jabalpurbreaking.com",
                    },
                  })
                }
                className="accent-primary"
              />
              Auto-send push alert when an article is marked Breaking
            </label>
          </div>
        </AdminCard>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 AUDIT LOG                                  */
/* -------------------------------------------------------------------------- */

export function AdminAuditLogManager() {
  const logs = useAuditLogs();
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const rows = (logs.data ?? []).filter((l) => {
    if (actionFilter !== "all" && l.action !== actionFilter) return false;
    if (search && !`${l.userName} ${l.targetLabel} ${l.details}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Security"
        title="Audit Log"
        description="Track every editorial, layout, and configuration change across your newsroom."
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <AdminInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by staff, target, or details..." className="pl-9" />
        </div>
        <AdminSelect value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="w-44">
          <option value="all">All actions</option>
          <option value="publish">Publish</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="settings">Settings</option>
          <option value="delete">Delete</option>
        </AdminSelect>
      </div>

      <AdminCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((log) => (
                <tr key={log.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-foreground">{log.userName}</span>
                    <span className="ms-2 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                      {log.userRole}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-bold uppercase text-foreground">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-foreground">{log.targetLabel}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="p-6"><EmptyAdmin title="No audit logs match your filter" /></div>}
      </AdminCard>
    </div>
  );
}
