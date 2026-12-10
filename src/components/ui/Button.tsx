import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { PencilBox } from "@/components/sketch/PencilBox";

type Variant = "primary" | "secondary" | "quiet";
type Size = "md" | "lg";

const base =
  "relative isolate inline-flex items-center justify-center gap-2 font-semibold transition-[color,transform,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

const variants: Record<Variant, string> = {
  primary: "text-paper hover:opacity-90",
  secondary: "text-ink hover:opacity-80",
  quiet: "font-medium text-ink underline decoration-ink/30 decoration-wavy underline-offset-4 hover:decoration-ink",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps & Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };
type ButtonAsLink = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children"> & { href: string };

/** The drawn backing: dark colored pencil for primary, a pencil outline for secondary. */
function Drawing({ variant }: { variant: Variant }) {
  if (variant === "quiet") return null;
  return (
    <span className="absolute inset-0 -z-10" aria-hidden="true">
      {variant === "primary" ? (
        <PencilBox shade={{ light: "#2f2b27", dark: "#1f1c19" }} paper="#3a3530" seed={61} radius={22} />
      ) : (
        <PencilBox seed={63} radius={22} />
      )}
    </span>
  );
}

/** A button, or a link styled as one when `href` is given. Drawn in pencil. */
export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", size = "md", className, children, ...rest } = props;
  const classes = cn(base, variants[variant], variant !== "quiet" && sizes[size], className);
  if (rest.href !== undefined) {
    return (
      <Link {...(rest as Omit<ButtonAsLink, keyof CommonProps>)} className={classes}>
        <Drawing variant={variant} />
        {children}
      </Link>
    );
  }
  return (
    <button type="button" {...(rest as Omit<ButtonAsButton, keyof CommonProps>)} className={classes}>
      <Drawing variant={variant} />
      {children}
    </button>
  );
}
