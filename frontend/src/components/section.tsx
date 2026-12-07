import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-primary pb-2">
      <h2 className="font-display text-xl font-bold text-foreground md:text-2xl">{title}</h2>
      {action}
    </div>
  );
}

export function SectionHeadingSkeleton() {
  return (
    <div className="mb-4 border-b-2 border-primary pb-2">
      <Skeleton className="h-7 w-48" />
    </div>
  );
}

export function AdSlot({ label = "विज्ञापन", className = "" }: { label?: string; className?: string }) {
  return (
    <div
      className={`flex min-h-24 items-center justify-center rounded border border-dashed border-news-line bg-muted/40 ${className}`}
      aria-label={label}
    >
      <span className="text-xs uppercase tracking-widest text-news-muted">{label}</span>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded border border-news-line bg-news-surface px-6 py-12 text-center">
      <p className="font-display text-lg font-bold text-foreground">{title}</p>
      {hint && <p className="mt-1 text-sm text-news-muted">{hint}</p>}
    </div>
  );
}
