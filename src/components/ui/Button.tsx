import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Every button on the site looks the same (the founder's call); `variant` is kept only so call sites read clearly. */
type Variant = "primary" | "secondary" | "quiet";
type Size = "sm" | "md" | "lg";

const base =
  "relative isolate inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[color,transform,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

const look = "text-paper hover:opacity-90";

const sizes: Record<Size, string> = {
  sm: "h-8 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

const INK = "#2f2b27";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps & Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };
type ButtonAsLink = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children"> & { href: string };

/**
 * The backing: one loose brush stroke of paint, tapered at the start and
 * dry-brushed at the end, instead of a box.
 */
function Stroke() {
  const id = useId().replace(/:/g, "");
  const fill = INK;
  return (
    <svg className="absolute -inset-x-1 -inset-y-0.5 -z-10 h-[calc(100%+4px)] w-[calc(100%+8px)] overflow-visible" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={`brush-${id}`} x="-5%" y="-15%" width="110%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.2" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="edge" />
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.6" numOctaves="2" seed="2" result="streaks" />
          <feColorMatrix in="streaks" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.3" result="dry" />
          <feComposite in="edge" in2="dry" operator="in" />
        </filter>
      </defs>
      <path
        filter={`url(#brush-${id})`}
        fill={fill}
        d="M7 33 C9 17 34 10 74 11 C116 12 158 7 187 12 C196 14 199 21 194 27 C199 33 198 44 190 48 C158 54 118 50 78 51 C44 52 17 55 9 45 C5 41 5 37 7 33 Z"
      />
    </svg>
  );
}

/** A button, or a link styled as one when `href` is given. Painted as a brush stroke. */
export function Button(props: ButtonAsButton | ButtonAsLink) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant, size = "md", className, children, ...rest } = props;
  const classes = cn(base, look, sizes[size], className);
  if (rest.href !== undefined) {
    return (
      <Link {...(rest as Omit<ButtonAsLink, keyof CommonProps>)} className={classes}>
        <Stroke />
        {children}
      </Link>
    );
  }
  return (
    <button type="button" {...(rest as Omit<ButtonAsButton, keyof CommonProps>)} className={classes}>
      <Stroke />
      {children}
    </button>
  );
}
