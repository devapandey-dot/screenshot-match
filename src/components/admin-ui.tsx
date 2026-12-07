import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminCard({
  children,
  className,
  title,
  action,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}) {
  return (
    <section className={cn("rounded-xl border border-white/10 bg-white/[0.045] p-4 shadow-sm", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-bold tracking-wide text-white">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-red-400">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-primary text-white shadow-lg shadow-red-950/20 hover:bg-primary-dark",
        variant === "secondary" && "border border-white/10 bg-white/[0.07] text-white hover:bg-white/[0.12]",
        variant === "ghost" && "text-slate-300 hover:bg-white/[0.07] hover:text-white",
        variant === "danger" && "bg-red-950/40 text-red-300 hover:bg-red-900/50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function AdminInput({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-red-500 focus:ring-2 focus:ring-red-500/20",
        className,
      )}
    />
  );
}

export function AdminTextarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-24 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-600 focus:border-red-500 focus:ring-2 focus:ring-red-500/20",
        className,
      )}
    />
  );
}

export function AdminSelect({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-10 w-full rounded-lg border border-white/10 bg-[#1c1c21] px-3 text-sm text-white outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20",
        className,
      )}
    />
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs font-semibold text-slate-300">
        {label}
        {hint && <span className="font-normal text-slate-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: "bg-slate-500/15 text-slate-300",
    pending: "bg-amber-500/15 text-amber-300",
    scheduled: "bg-blue-500/15 text-blue-300",
    published: "bg-emerald-500/15 text-emerald-300",
    unpublished: "bg-orange-500/15 text-orange-300",
    archived: "bg-slate-700/30 text-slate-400",
    active: "bg-emerald-500/15 text-emerald-300",
    inactive: "bg-slate-500/15 text-slate-400",
  };
  const labels: Record<string, string> = {
    draft: "Draft",
    pending: "Pending",
    scheduled: "Scheduled",
    published: "Published",
    unpublished: "Unpublished",
    archived: "Archived",
    active: "Active",
    inactive: "Inactive",
  };
  return <span className={cn("inline-flex rounded-full px-2 py-1 text-[11px] font-bold", styles[status] ?? styles.draft)}>{labels[status] ?? status}</span>;
}

export function ProgressBar({ value, color = "bg-primary" }: { value: number; color?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function EmptyAdmin({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <p className="font-semibold text-white">{title}</p>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    </div>
  );
}

export function LoadingRows({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, index) => <Skeleton key={index} className="h-12 rounded-lg bg-white/5" />)}
    </div>
  );
}
