"use client";

import { useId } from "react";
import { seededRandom } from "@/lib/utils/seeded";
import { GRAPHITE } from "./PencilBox";
import { useElementSize } from "./useElementSize";

/**
 * The spiral binding, drawn in pencil: each coil comes up out of a punched
 * hole, loops over the top edge, and goes down behind the pages.
 */
export function PencilSpiral({ className }: { className?: string }) {
  const [ref, size] = useElementSize<SVGSVGElement>();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  // The svg straddles the book's top edge: the edge sits at its vertical middle.
  let loops: Array<{ x: number; front: string; back: string; hole: { x: number; y: number } }> = [];
  if (size) {
    const gap = size.w < 500 ? 30 : 38;
    const count = Math.max(6, Math.floor(size.w / gap));
    const step = size.w / count;
    const edge = size.h / 2;
    const rand = seededRandom(7);
    loops = Array.from({ length: count }, (_, i) => {
      const x = step * (i + 0.5) + (rand() - 0.5) * 1.2;
      const holeY = edge + 11;
      const top = 2 + rand() * 1.5;
      const lean = 6.5 + rand() * 1.4; // the coil is wound on a slant, like a real spiral
      // Front: out of the punched hole and up over the top edge.
      const front = `M${x.toFixed(1)},${(holeY - 1).toFixed(1)} C${(x - 1.6).toFixed(1)},${(edge - 2).toFixed(1)} ${(x - 0.6).toFixed(1)},${(top + 1).toFixed(1)} ${(x + lean * 0.55).toFixed(1)},${top.toFixed(1)}`;
      // Back: over the top and down behind the pages; it stops where the book's edge hides it.
      const back = `M${(x + lean * 0.55).toFixed(1)},${top.toFixed(1)} C${(x + lean * 1.25).toFixed(1)},${(top - 0.4).toFixed(1)} ${(x + lean * 1.55).toFixed(1)},${(edge - 8).toFixed(1)} ${(x + lean * 1.4).toFixed(1)},${edge.toFixed(1)}`;
      return { x, front, back, hole: { x: x + 0.2, y: holeY } };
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
            <g key={i}>
              {/* the punched hole in the pages */}
              <ellipse cx={l.hole.x} cy={l.hole.y} rx="4.4" ry="4" fill="#d9d1c2" stroke={GRAPHITE} strokeWidth="1" />
              <ellipse cx={l.hole.x} cy={l.hole.y + 0.8} rx="3" ry="2.5" fill={GRAPHITE} fillOpacity="0.55" stroke="none" />
              {/* the wire going behind, a touch lighter, then the wire in front */}
              <path d={l.back} strokeWidth="2.4" opacity="0.7" />
              <path d={l.front} strokeWidth="2.8" />
              <path d={l.front} strokeWidth="0.9" stroke="#fbf8f1" opacity="0.55" transform="translate(-0.6 0)" />
            </g>
          ))}
        </g>
      ) : null}
    </svg>
  );
}
