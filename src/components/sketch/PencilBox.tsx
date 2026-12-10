"use client";

import { useId } from "react";
import { cn } from "@/lib/utils/cn";
import { roughRect } from "./rough";
import { useElementSize } from "./useElementSize";

export const GRAPHITE = "#3b3631";

interface PencilBoxProps {
  /** Colored-pencil shading. Leave out for an outline only. */
  shade?: { light: string; dark: string };
  /** Solid paper underneath, so nothing behind shows through the strokes. */
  paper?: string;
  outline?: boolean;
  seed?: number;
  radius?: number;
  className?: string;
}

/**
 * Fills its parent with a drawing of a box: optional paper, colored-pencil
 * hatching with grainy, uneven strokes, and a freehand graphite outline.
 * Drawn in real pixels (measured), so strokes stay crisp at every size.
 */
export function PencilBox({ shade, paper, outline = true, seed = 1, radius = 6, className }: PencilBoxProps) {
  const [ref, size] = useElementSize<SVGSVGElement>();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${name}-${uid}`;

  return (
    <svg ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full overflow-visible", className)}>
      {size ? (
        <>
          <defs>
            <clipPath id={id("clip")}>
              <path d={roughRect(size.w, size.h, seed, 1.5, radius)} />
            </clipPath>
            {shade ? (
              <>
                {/* Two layers of hatching at different angles, like a pencil worked back and forth. */}
                <pattern id={id("h1")} width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
                  <line x1="1" y1="0" x2="1" y2="4.5" stroke={shade.dark} strokeWidth="1.7" />
                </pattern>
                <pattern id={id("h2")} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-48)">
                  <line x1="1" y1="0" x2="1" y2="6" stroke={shade.dark} strokeWidth="1.1" />
                </pattern>
                {/* Pencil grain: stroke edges wobble and tiny flecks of paper show through. */}
                <filter id={id("pencil")} x="-2%" y="-2%" width="104%" height="104%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed={seed} result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="d" />
                  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed={seed + 5} result="g" />
                  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45" result="ga" />
                  <feComposite in="d" in2="ga" operator="in" />
                </filter>
                {/* Broad, slow variation so the shading is heavier in some places than others. */}
                <filter id={id("patchy")}>
                  <feTurbulence type="fractalNoise" baseFrequency="0.004 0.012" numOctaves="2" seed={seed + 9} result="p" />
                  <feColorMatrix in="p" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 1.35" result="pa" />
                  <feComposite in="SourceGraphic" in2="pa" operator="in" />
                </filter>
              </>
            ) : null}
            <filter id={id("wobble")} x="-1%" y="-1%" width="102%" height="102%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={seed + 2} result="w" />
              <feDisplacementMap in="SourceGraphic" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>

          <g clipPath={`url(#${id("clip")})`}>
            {paper ? <rect width={size.w} height={size.h} fill={paper} /> : null}
            {shade ? (
              <g filter={`url(#${id("pencil")})`}>
                <rect width={size.w} height={size.h} fill={shade.light} opacity="0.8" />
                <g filter={`url(#${id("patchy")})`}>
                  <rect width={size.w} height={size.h} fill={`url(#${id("h1")})`} opacity="0.85" />
                </g>
                <rect width={size.w} height={size.h} fill={`url(#${id("h2")})`} opacity="0.45" />
              </g>
            ) : null}
          </g>

          {outline ? (
            <g filter={`url(#${id("wobble")})`} fill="none" stroke={GRAPHITE} strokeLinecap="round" strokeLinejoin="round">
              <path d={roughRect(size.w, size.h, seed, 1.5, radius)} strokeWidth="1.7" opacity="0.85" />
              <path d={roughRect(size.w, size.h, seed + 31, 2.5, radius, 2.4)} strokeWidth="0.9" opacity="0.45" />
            </g>
          ) : null}
        </>
      ) : null}
    </svg>
  );
}
