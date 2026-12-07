import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Compact shows only the JB badge (mobile / collapsed sidebar). */
  compact?: boolean;
  /** Large editorial masthead variant for the public header. */
  size?: "sm" | "md" | "lg";
  /** Unused legacy prop kept for compatibility. */
  imageOnly?: boolean;
}

export function Logo({ className, compact = false, size = "md" }: LogoProps) {
  const imgSize = compact
    ? "h-10 w-10 object-cover"
    : size === "lg"
      ? "h-20 w-auto md:h-24 object-contain"
      : size === "sm"
        ? "h-11 w-auto object-contain"
        : "h-12 w-auto object-contain";

  return (
    <span className={cn("m-0 inline-flex items-center p-0 leading-none", className)}>
      <img
        src="/logo.png"
        alt="JB Jabalpur Breaking"
        className={cn(imgSize, "m-0 block shrink-0 p-0")}
      />
    </span>
  );
}
