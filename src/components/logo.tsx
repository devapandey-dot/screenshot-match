import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Compact shows only the JB badge (mobile). */
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary font-display text-lg font-bold italic text-white shadow-sm"
      >
        JB
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-bold uppercase italic tracking-tight text-foreground">
            Jabalpur
          </span>
          <span className="font-display text-base font-extrabold uppercase italic tracking-tight text-primary">
            Breaking
          </span>
        </span>
      )}
    </span>
  );
}
