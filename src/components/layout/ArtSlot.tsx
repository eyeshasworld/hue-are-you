import Image from "next/image";
import { artwork, type ArtworkName } from "@/lib/assets";
import { cn } from "@/lib/utils/cn";

interface ArtSlotProps {
  name: ArtworkName;
  /** Describe the drawing for screen readers. Use "" if purely decorative. */
  alt: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Reserved space for a founder-supplied illustration. Shows the artwork once
 * it's listed in src/lib/assets.ts, otherwise a dashed placeholder that names
 * the file it's waiting for.
 */
export function ArtSlot({ name, alt, width, height, className }: ArtSlotProps) {
  const src: string | null = artwork[name];
  if (src) {
    return <Image src={src} alt={alt} width={width} height={height} className={className} />;
  }
  return (
    <div
      aria-hidden="true"
      style={{ aspectRatio: `${width} / ${height}` }}
      className={cn(
        "flex w-full items-center justify-center rounded-lg border border-dashed border-line p-4 text-center text-xs text-ink-soft",
        className,
      )}
    >
      illustrations/{name}
    </div>
  );
}
