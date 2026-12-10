"use client";

import { useId } from "react";
import type { Hex } from "@/types";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { cn } from "@/lib/utils/cn";

const GRAPHITE = "#3a3530";

// An artist's palette, thumb hole on the left: drawn in a 320×240 box.
const BOARD =
  "M64 26 C130 -4 246 4 293 56 C330 98 316 170 262 202 C212 232 146 238 100 222 C72 212 70 190 88 176 C106 163 110 143 90 135 C70 127 54 142 40 152 C18 166 2 142 5 110 C8 74 30 42 64 26 Z";
const BOARD_2 =
  "M66 28.5 C131 -1 244 7 291 58 C327 99 313 168 260 199.5 C211 229 147 235 101 219.5 C74.5 210 73 191 90.5 178 C109 164 112 141 91 133 C70.5 125 53 140 39 150 C19 163.5 4.6 141 7.6 110 C10.6 75.6 32 44.6 66 28.5";
const HOLE = "M56 80 C56 70 66 64 77 66 C88 68 94 77 91 87 C88 97 76 101 66 98 C59 96 56 89 56 80 Z";

/** Where the paints sit on the board, as fractions of its box, for two paints and for more. */
const TWO = [
  { x: 0.5, y: 0.3 },
  { x: 0.75, y: 0.58 },
];
const MANY = [
  { x: 0.42, y: 0.24 }, { x: 0.63, y: 0.18 }, { x: 0.82, y: 0.33 },
  { x: 0.52, y: 0.5 }, { x: 0.75, y: 0.58 }, { x: 0.52, y: 0.77 },
  { x: 0.9, y: 0.6 }, { x: 0.32, y: 0.84 },
];
export const PALETTE_MAX = MANY.length;

export interface PalettePaint {
  hex: Hex;
  label: string;
  /** A small pencil heart on the paint: whole, or cracked. Left out: no heart. */
  heart?: "whole" | "broken";
}

/**
 * A wooden paint palette drawn in colored pencil, holding up to eight paints
 * (a person's two, or a group's). Each paint is a button; pressing one picks it up.
 */
export function PaintPalette({ paints, selected, onPick, className }: {
  paints: PalettePaint[];
  /** Which paint is picked, by index. */
  selected?: number | null;
  onPick: (i: number) => void;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const wells = paints.length <= 2 ? TWO : MANY;
  const size = paints.length <= 2 ? "34%" : paints.length <= 4 ? "26%" : "21%";
  return (
    <div className={cn("relative aspect-[4/3]", className)}>
      <svg viewBox="0 0 320 240" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id={`wob-${id}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="21" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="g" />
            <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.14  0 0 0 -0.9 0.55" />
          </filter>
          <clipPath id={`board-${id}`}>
            <path d={BOARD} />
            </clipPath>
          <mask id={`holes-${id}`}>
            <rect width="320" height="240" fill="white" />
            <path d={HOLE} fill="black" />
          </mask>
        </defs>
        {/* Its shadow on the desk. */}
        <path d={BOARD} transform="translate(7 9)" fill="#7d7468" opacity="0.22" mask={`url(#holes-${id})`} filter={`url(#wob-${id})`} />
        <g filter={`url(#wob-${id})`} mask={`url(#holes-${id})`}>
          {/* Wood, colored in with pencil, with a few grain lines. */}
          <path d={BOARD} fill="#dcc4a0" />
          <g clipPath={`url(#board-${id})`}>
            <rect width="320" height="240" filter={`url(#grain-${id})`} opacity="0.55" />
            <g fill="none" stroke="#a98257" strokeWidth="0.9" opacity="0.55" strokeLinecap="round">
              <path d="M20 120 C80 104 150 112 220 92 C260 80 290 82 318 70" />
              <path d="M40 160 C110 150 160 160 230 140 C270 128 300 132 318 120" />
              <path d="M100 46 C150 40 210 52 260 40" />
              <path d="M110 196 C160 188 220 196 270 180" />
            </g>
          </g>
          <path d={BOARD} fill="none" stroke={GRAPHITE} strokeWidth="2" strokeLinejoin="round" />
          <path d={BOARD_2} fill="none" stroke={GRAPHITE} strokeWidth="0.9" opacity="0.45" strokeLinejoin="round" />
          <path d={HOLE} fill="none" stroke={GRAPHITE} strokeWidth="1.8" />
        </g>
        {/* The thumb hole: pencil around the edge. */}
        <path d={HOLE} fill="none" stroke={GRAPHITE} strokeWidth="0.8" opacity="0.4" transform="translate(1 1)" filter={`url(#wob-${id})`} />
      </svg>

      {paints.slice(0, PALETTE_MAX).map((p, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(i)}
          aria-label={p.label}
          aria-pressed={selected === i}
          className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          style={{ left: `${wells[i].x * 100}%`, top: `${wells[i].y * 100}%`, width: size }}
        >
          <PaintSwatch hex={p.hex} shape="dab" seed={i * 13 + 5} decorative className={cn("h-auto w-full transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.05] group-active:scale-[0.97]", selected === i && "scale-[1.08]")} />
          {/* A pencil heart on the paint: whole for the one you're drawn to, cracked for the other. */}
          {p.heart ? <svg viewBox="0 0 24 24" className="pointer-events-none absolute -right-1 -top-1 h-[26%] w-[26%] overflow-visible" aria-hidden="true" fill="#fbf8f1" stroke={GRAPHITE} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20.2 C6.2 15.6 3 12.4 3 8.6 C3 6 5 4 7.5 4 C9.4 4 10.9 5.3 12 7 C13.1 5.3 14.6 4 16.5 4 C19 4 21 6 21 8.6 C21 12.4 17.8 15.6 12 20.2 Z" strokeWidth="1.7" />
            {p.heart === "broken" ? <path d="M12 7 L10.4 10.3 L13.2 12.6 L10.9 15.8 L12 20" fill="none" strokeWidth="1.5" /> : null}
          </svg> : null}
        </button>
      ))}
    </div>
  );
}
