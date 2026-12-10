import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** A plain paper surface with a thin border. Use only for content that really is a separate object. */
export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("rounded-xl border border-line bg-paper p-6", className)} {...rest} />;
}
