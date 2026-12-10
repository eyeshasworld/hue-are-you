import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Small pill for mood words, statuses and "soon" markers. */
export function Chip({ className, ...rest }: ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full border border-line px-3 py-0.5 text-xs text-ink-soft", className)}
      {...rest}
    />
  );
}
