import { useSyncExternalStore } from "react";
import type { Hex } from "@/types";

/**
 * The paintbrush cursor, built in code so the bristle tip can carry the paint
 * a person has just picked. With no paint it matches
 * public/icons/paintbrush-cursor.svg (the default set in globals.css).
 * Shown at 42px; hotspot: the bristle tip, (4, 38).
 */
function brushSvg(paint: Hex | null): string {
  const shapes = {
    bristles: "M0.4 0 C2.4 -1.6 5.4 -2.7 9.2 -2.6 L9.2 2.6 C5.4 2.7 2.4 1.6 0.4 0 Z",
    ferrule: "M9.2 -2.9 L14.4 -2.8 L14.4 2.8 L9.2 2.9 Z",
    handle: "M14.4 -2.4 C20 -3 27 -2.2 34.6 -1.1 C36 -0.6 36 0.6 34.6 1.1 C27 2.2 20 3 14.4 2.4 Z",
  };
  const tip = paint
    ? `<path d="M0.4 0 C1.6 -1.1 3.2 -2 5.2 -2.4 C5.6 -0.7 5.6 0.7 5.2 2.4 C3.2 2 1.6 1.1 0.4 0 Z" fill="${paint}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" viewBox="0 0 32 32"><g transform="translate(3 29) rotate(-45)" stroke-linecap="round" stroke-linejoin="round"><g fill="none" stroke="#fbf8f1" stroke-width="3.2" opacity="0.9"><path d="${shapes.bristles}"/><path d="${shapes.ferrule}"/><path d="${shapes.handle}"/></g><path d="${shapes.handle}" fill="#b98656" stroke="#2f2b27" stroke-width="1.05"/><path d="M17 -0.9 C22 -1.3 27 -0.9 32 -0.4" fill="none" stroke="#d9b48a" stroke-width="0.9"/><path d="${shapes.ferrule}" fill="#b9b0a2" stroke="#2f2b27" stroke-width="1.05"/><path d="M11.1 -2.6 L11.2 2.6 M12.6 -2.6 L12.6 2.6" fill="none" stroke="#7d7468" stroke-width="0.6"/><path d="${shapes.bristles}" fill="#d8bf9c" stroke="#2f2b27" stroke-width="1.05"/>${tip}<path d="M5.5 -1.3 L8.6 -1.5 M5.6 1.2 L8.6 1.4" fill="none" stroke="#a98257" stroke-width="0.55"/></g></svg>`;
}

// The paint on the brush right now, shared with anything that paints with it (doodles).
let current: Hex | null = null;
let cleanings = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

/** The paint on the brush, or null while it's clean. */
export function useBrushPaint(): Hex | null {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

/** Changes each time the brush is washed, so doodles can be wiped with it. */
export function useBrushCleanings(): number {
  return useSyncExternalStore(subscribe, () => cleanings, () => 0);
}

/** Dip the cursor's brush in a paint, or pass null to clean it. `wipe` also clears every page's doodles (start over). */
export function setBrushPaint(paint: Hex | null, { wipe = false }: { wipe?: boolean } = {}) {
  if (typeof document === "undefined") return;
  if (paint !== current || wipe) {
    if (wipe) cleanings += 1;
    current = paint;
    emit();
  }
  const root = document.documentElement;
  if (!paint) {
    root.style.removeProperty("--brush-cursor");
    return;
  }
  const url = `data:image/svg+xml,${encodeURIComponent(brushSvg(paint))}`;
  root.style.setProperty("--brush-cursor", `url("${url}") 4 38`);
}
