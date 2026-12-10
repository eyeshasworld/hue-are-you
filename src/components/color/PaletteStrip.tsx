import type { PaletteSwatch } from "@/types";
import { describeColor, readableInkOn } from "@/lib/utils/color";
import { cn } from "@/lib/utils/cn";
import { handwrittenClass } from "@/lib/utils/typography";

interface PaletteStripProps {
  label: string;
  swatches: PaletteSwatch[];
}

/**
 * A row of colors, one per person, each labelled with who chose it and its HEX.
 * Original colors are kept exactly: no blending, no de-duplication.
 */
export function PaletteStrip({ label, swatches }: PaletteStripProps) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-sm text-ink-soft">{label}</figcaption>
      <ul className="flex h-40 overflow-hidden rounded-lg border border-line">
        {swatches.map((s) => {
          const ink = readableInkOn(s.colorHex);
          return (
            <li
              key={`${s.userId}-${s.colorHex}`}
              className="flex min-w-0 flex-1 flex-col justify-end gap-0.5 p-3"
              style={{ backgroundColor: s.colorHex, color: ink }}
              aria-label={`${s.displayName}: ${describeColor(s.colorHex)}, ${s.colorHex}`}
            >
              <span className={cn("truncate text-lg leading-none", handwrittenClass(s.displayName))}>{s.displayName}</span>
              <span className="truncate text-[11px] tabular-nums opacity-80">{s.colorHex.toUpperCase()}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
