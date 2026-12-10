import type { CSSProperties } from "react";
import type { Hex } from "@/types";
import { describeColor } from "@/lib/utils/color";
import { hashSeed } from "@/lib/utils/seeded";
import { paintPath, type PaintShape } from "@/lib/utils/paint-shape";

interface PaintSwatchProps {
  hex: Hex;
  shape?: PaintShape;
  /** Changes the hand-made outline. Defaults to one derived from the color. */
  seed?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Defaults to the color's plain name and HEX. */
  label?: string;
  /** Set when the swatch sits next to text that already names the color. */
  decorative?: boolean;
}

export const PAINT_VIEWBOX = { swatch: [240, 180], dab: [160, 160] } as const;

/** The SVG filter that turns a flat shape into gouache on paper. Shared with the downloadable card. */
export function PaintFilter({ id, seed, shape }: { id: string; seed: number; shape: PaintShape }) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
      {/* 1. Rough up the outline. */}
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed={seed} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={shape === "dab" ? 10 : 12} xChannelSelector="R" yChannelSelector="G" result="shape" />
      {/* 2. Brush streaks: stretched noise that thins the paint in bands. */}
      <feTurbulence type="fractalNoise" baseFrequency="0.01 0.07" numOctaves="2" seed={seed + 7} result="streaks" />
      <feColorMatrix in="streaks" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.4 1.22" result="streakAlpha" />
      {/* 3. Paper grain: fine speckle where pigment skipped the tooth. */}
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed + 3} result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.45 1.3" result="grainAlpha" />
      <feComposite in="streakAlpha" in2="grainAlpha" operator="arithmetic" k1="1" result="texture" />
      <feComposite in="shape" in2="texture" operator="in" result="body" />
      {/* 4. Pigment pools at the edge as it dries: a darker rim. */}
      <feMorphology in="shape" operator="erode" radius="2.5" result="inner" />
      <feComposite in="shape" in2="inner" operator="out" result="rim" />
      <feGaussianBlur in="rim" stdDeviation="1.1" result="rimSoft" />
      <feComponentTransfer in="rimSoft" result="rimDark">
        <feFuncR type="linear" slope="0.72" />
        <feFuncG type="linear" slope="0.72" />
        <feFuncB type="linear" slope="0.72" />
        <feFuncA type="linear" slope="0.55" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="body" />
        <feMergeNode in="rimDark" />
      </feMerge>
    </filter>
  );
}

/**
 * A color drawn as a patch of gouache on paper: ragged edge, pigment pooling
 * at the rim, brush streaks and paper grain showing through. Pure SVG, so it
 * scales to any size and needs no image files.
 */
export function PaintSwatch({ hex, shape = "swatch", seed, className, style, label, decorative }: PaintSwatchProps) {
  const s = seed ?? hashSeed(hex) % 1000;
  const [w, h] = PAINT_VIEWBOX[shape];
  const id = `paint-${shape}-${s}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={style}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : (label ?? `${describeColor(hex)} paint, ${hex.toUpperCase()}`)}
    >
      <defs>
        <PaintFilter id={id} seed={s} shape={shape} />
      </defs>
      <path d={paintPath(shape, s, w, h)} fill={hex} filter={`url(#${id})`} />
    </svg>
  );
}
