"use client";

import { useId } from "react";
import { seededRandom } from "@/lib/utils/seeded";
import { GRAPHITE } from "./PencilBox";
import { useElementSize } from "./useElementSize";

/** The spiral binding, drawn in pencil: a row of wire loops through punched holes. */
export function PencilSpiral({ className }: { className?: string }) {
  const [ref, size] = useElementSize<SVGSVGElement>();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  let loops: Array<{ x: number; d: string; tilt: number }> = [];
  if (size) {
    const gap = size.w < 500 ? 26 : 34;
    const count = Math.max(6, Math.floor(size.w / gap));
    const step = size.w / count;
    const rand = seededRandom(7);
    loops = Array.from({ length: count }, (_, i) => {
      const x = step * (i + 0.5);
      const w = 7 + rand() * 1.5, top = 2 + rand() * 2, bottom = size.h - 6;
      // A narrow loop: up from the hole, over the top edge, and back down behind.
      const d = `M${(x - w / 2).toFixed(1)},${bottom} C${(x - w / 2 - 1).toFixed(1)},${top + 4} ${(x - w / 4).toFixed(1)},${top} ${x.toFixed(1)},${top} C${(x + w / 4).toFixed(1)},${top} ${(x + w / 2 + 1).toFixed(1)},${top + 4} ${(x + w / 2).toFixed(1)},${bottom - 3}`;
      return { x, d, tilt: (rand() - 0.5) * 6 };
    });
  }

  return (
    <svg ref={ref} aria-hidden="true" className={className}>
      <defs>
        <filter id={`spiral-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
      </defs>
      {size ? (
        <g filter={`url(#spiral-${uid})`} fill="none" stroke={GRAPHITE} strokeLinecap="round">
          {loops.map((l, i) => (
            <g key={i} transform={`rotate(${l.tilt.toFixed(1)} ${l.x.toFixed(1)} ${size.h - 6})`}>
              {/* punched hole, shaded in */}
              <ellipse cx={l.x} cy={size.h - 5} rx="3.6" ry="3.2" fill={GRAPHITE} fillOpacity="0.55" stroke="none" />
              <path d={l.d} strokeWidth="2" />
              <path d={l.d} strokeWidth="0.8" opacity="0.5" transform="translate(1.2 0.5)" />
            </g>
          ))}
        </g>
      ) : null}
    </svg>
  );
}
