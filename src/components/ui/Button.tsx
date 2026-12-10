import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Every button on the site looks the same (the founder's call); `variant` is kept only so call sites read clearly. */
type Variant = "primary" | "secondary" | "quiet";
type Size = "sm" | "md" | "lg";

const base =
  "relative isolate inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[color,transform,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

// Ink lettering in a pencil-drawn oval; on hover the oval fills with a soft pencil wash.
const look = "group/btn text-ink";

const sizes: Record<Size, string> = {
  sm: "h-8 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

const GRAPHITE_LINE = "#3a3530";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps & Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };
type ButtonAsLink = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children"> & { href: string };

/**
 * The backing: a soft oval drawn in pencil (two light passes, a little
 * wobbly), like a word circled in a sketchbook. No box, no paint, no underline.
 */
function Oval() {
  const id = useId().replace(/:/g, "");
  const pass1 = "M32 5 C14 5 4 16 4 30 C4 45 15 55 33 55 L168 56 C186 56 196 45 196 30 C196 15 186 4 167 5 Z";
  const pass2 = "M30 6.5 C13 7 5.5 17 5.5 30.5 C5.5 44 16 53.5 34 53.8 L167 54.5 C184 54.2 194.6 44 194.4 29.5 C194.2 16 184 5.6 166 6.2 Z";
  return (
    <svg className="absolute inset-0 -z-10 h-full w-full overflow-visible" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={`pencil-${id}`} x="-5%" y="-15%" width="110%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter={`url(#pencil-${id})`}>
        <path d={pass1} fill="#efe7d6" className="opacity-0 transition-opacity duration-150 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100" />
        <path d={pass1} fill="none" stroke={GRAPHITE_LINE} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={pass2} fill="none" stroke={GRAPHITE_LINE} strokeWidth="0.8" opacity="0.45" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A button, or a link styled as one when `href` is given. Drawn as a pencil oval. */
export function Button(props: ButtonAsButton | ButtonAsLink) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant, size = "md", className, children, ...rest } = props;
  const classes = cn(base, look, sizes[size], className);
  if (rest.href !== undefined) {
    return (
      <Link {...(rest as Omit<ButtonAsLink, keyof CommonProps>)} className={classes}>
        <Oval />
        {children}
      </Link>
    );
  }
  return (
    <button type="button" {...(rest as Omit<ButtonAsButton, keyof CommonProps>)} className={classes}>
      <Oval />
      {children}
    </button>
  );
}
