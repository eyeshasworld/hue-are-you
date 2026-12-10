"use client";

import { useRef, type KeyboardEvent } from "react";
import type { Hex } from "@/types";
import { cn } from "@/lib/utils/cn";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { ringColors } from "./starter-colors";

const SIZE = 200;
const C = SIZE / 2;
const R_OUT = 97;
const R_IN = 63;
const GAP = 0.6; // degrees of paper between segments

function point(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
}

/** One ring segment, from `a0` to `a1` degrees clockwise from the top. */
function segment(a0: number, a1: number, rOut = R_OUT, rIn = R_IN) {
  return [
    `M${point(rOut, a0)}`,
    `A${rOut} ${rOut} 0 0 1 ${point(rOut, a1)}`,
    `L${point(rIn, a1)}`,
    `A${rIn} ${rIn} 0 0 0 ${point(rIn, a0)}`,
    "Z",
  ].join(" ");
}

interface ColorRingProps {
  value: Hex;
  onChange: (hex: Hex) => void;
  /** Accessible name for the paint in the middle (the color's name, if it has one). */
  paintLabel: string;
  className?: string;
}

/**
 * A soft color wheel to start from: 24 muted paints around a ring, with the
 * person's own mixed paint pooled in the middle. Works as a radio group: tab
 * in, then arrow keys move around the ring.
 */
export function ColorRing({ value, onChange, paintLabel, className }: ColorRingProps) {
  const refs = useRef<Array<SVGPathElement | null>>([]);
  const selected = ringColors.findIndex((c) => c.hex === value);
  const step = 360 / ringColors.length;

  function onKey(e: KeyboardEvent<SVGPathElement>, i: number) {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange(ringColors[i].hex);
      return;
    }
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + ringColors.length) % ringColors.length;
    onChange(ringColors[next].hex);
    refs.current[next]?.focus();
  }

  return (
    // The ring is always a circle: as big as the space allows, in either direction.
    <div className={cn("relative [container-type:size]", className)}>
      <div className="absolute inset-0 m-auto aspect-square w-[min(100cqw,100cqh)]">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full overflow-visible" role="radiogroup" aria-label="Start from a color on the ring">
          <defs>
            <filter id="ring-grain" x="-5%" y="-5%" width="110%" height="110%">
              {/* Darker flecks of paper tooth over flat paint, then a slightly wobbly edge. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="noise" />
              <feColorMatrix in="noise" values="0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 1.4 -0.62" result="flecks" />
              <feComposite in="flecks" in2="SourceGraphic" operator="in" result="toothed" />
              <feMerge result="painted"><feMergeNode in="SourceGraphic" /><feMergeNode in="toothed" /></feMerge>
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" result="warp" />
              <feDisplacementMap in="painted" in2="warp" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter="url(#ring-grain)">
            {ringColors.map((c, i) => {
              const isOn = i === selected;
              const a0 = i * step + GAP / 2, a1 = (i + 1) * step - GAP / 2;
              return (
                <path
                  key={c.hex}
                  ref={(el) => { refs.current[i] = el; }}
                  d={isOn ? segment(a0, a1, R_OUT + 3, R_IN + 1) : segment(a0, a1)}
                  fill={c.hex}
                  role="radio"
                  aria-checked={isOn}
                  aria-label={`${c.name}, ${c.hex.toUpperCase()}`}
                  tabIndex={isOn || (selected === -1 && i === 0) ? 0 : -1}
                  onClick={() => onChange(c.hex)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="ring-seg outline-none"
                >
                  <title>{`${c.name} ${c.hex.toUpperCase()}`}</title>
                </path>
              );
            })}
          </g>
          {/* A pencil outline around the chosen segment, drawn above the grain so it stays crisp. */}
          {selected >= 0 ? (
            <path
              d={segment(selected * step + GAP / 2, (selected + 1) * step - GAP / 2, R_OUT + 3, R_IN + 1)}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.4"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          ) : null}
        </svg>
        {/* The person's paint, pooled in the middle of the ring. */}
        <div className="pointer-events-none absolute inset-[22%] flex items-center justify-center">
          <PaintSwatch hex={value} shape="dab" label={paintLabel} className="h-auto w-full" />
        </div>
      </div>
    </div>
  );
}
