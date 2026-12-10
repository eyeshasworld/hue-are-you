import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Standard page width and padding. */
export function PageShell({ className, ...rest }: ComponentProps<"main">) {
  return <main id="main" className={cn("mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:py-16", className)} {...rest} />;
}
