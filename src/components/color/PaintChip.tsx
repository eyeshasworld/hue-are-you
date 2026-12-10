import type { Hex } from "@/types";
import { cn } from "@/lib/utils/cn";
import { describeColor } from "@/lib/utils/color";
import { handwrittenClass } from "@/lib/utils/typography";

interface PaintChipProps {
  hex: Hex;
  /** Handwritten caption under the color, e.g. "the colour of my favourite lipstick". */
  caption?: string;
  /** Small print, e.g. who chose it. */
  byline?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: { box: "w-36", swatch: "h-24", caption: "text-lg" },
  md: { box: "w-52", swatch: "h-36", caption: "text-xl" },
  lg: { box: "w-72", swatch: "h-52", caption: "text-2xl" },
};

/**
 * A color shown like a paint sample card: the swatch, then a paper strip with
 * a handwritten caption, the HEX value and a plain-language color name.
 * The HEX and name are always visible so meaning never depends on color alone.
 */
export function PaintChip({ hex, caption, byline, size = "md", className }: PaintChipProps) {
  const s = sizes[size];
  const name = describeColor(hex);
  return (
    <figure className={cn("shrink-0 bg-[#fbf8f2] p-2 shadow-[0_1px_2px_rgb(43_39_35/0.12),0_8px_24px_-12px_rgb(43_39_35/0.25)]", s.box, className)}>
      <div className={cn("w-full", s.swatch)} style={{ backgroundColor: hex }} role="img" aria-label={`${name}, ${hex}`} />
      <figcaption className="flex flex-col gap-1 px-1 pt-3 pb-1">
        {caption ? <span className={cn(handwrittenClass(caption), "leading-tight text-ink", s.caption)}>{caption}</span> : null}
        <span className="flex items-baseline justify-between gap-2 text-[11px] text-ink-soft">
          <span className="font-medium tabular-nums">{hex.toUpperCase()}</span>
          <span>{byline ?? name}</span>
        </span>
      </figcaption>
    </figure>
  );
}
