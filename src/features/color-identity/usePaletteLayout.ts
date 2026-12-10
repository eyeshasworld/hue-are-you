"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

export interface PaletteLayout {
  /** "side": title on the left, palette on the right of the book. "stack": both under the book (phones). */
  mode: "side" | "stack";
  /** CSS variables for the stage, in px. */
  vars: Record<string, string>;
}

const INFO_W = 260;
const GAP = 28;
const MIN_BOOK = 520;

/**
 * Where everything goes on the last page, measured rather than guessed so it
 * holds in every browser: the book shrinks and slides so the title column
 * fits on its left and the paint palette on its right, with nothing overlapping.
 */
export function usePaletteLayout(stageRef: RefObject<HTMLElement | null>, bookRef: RefObject<HTMLElement | null>): PaletteLayout {
  const [layout, setLayout] = useState<PaletteLayout>({ mode: "stack", vars: {} });

  useLayoutEffect(() => {
    const stage = stageRef.current, book = bookRef.current;
    if (!stage || !book) return;
    const measure = () => {
      const cs = getComputedStyle(stage);
      const padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
      const W = stage.clientWidth - padL - padR;
      // The book's own (untransformed) box, relative to the stage.
      const B = book.offsetWidth, H = book.offsetHeight;
      const top = book.offsetTop;
      const palW = Math.max(190, Math.min(280, W * 0.17));
      const room = W - INFO_W - palW - GAP * 2 - 24; // 24: the book's drawn shadow
      if (W < 1000 || room < MIN_BOOK) {
        setLayout({ mode: "stack", vars: {} });
        return;
      }
      const s = Math.min(0.88, room / B, 1);
      const bw = B * s, bh = H * s;
      const left = padL + INFO_W + GAP + Math.max(0, (room - bw) / 2);
      const shift = left + bw / 2 - (padL + W / 2);
      const centerY = top + H / 2;
      const palH = palW * 0.75;
      setLayout({
        mode: "side",
        vars: {
          "--book-s": String(s),
          "--book-x": `${shift}px`,
          "--info-left": `${Math.max(padL, left - GAP - INFO_W - 40)}px`,
          "--info-w": `${INFO_W}px`,
          "--info-top": `${centerY}px`,
          "--pal-left": `${left + bw + GAP + 10}px`,
          "--pal-top": `${centerY + bh / 2 - palH}px`,
          "--pal-w": `${palW}px`,
        },
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(book);
    return () => ro.disconnect();
  }, [stageRef, bookRef]);

  return layout;
}
