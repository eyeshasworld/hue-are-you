"use client";

import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { useBrushPaint } from "@/lib/cursor/brush-cursor";

/** Anything you'd press, type in or pick from never starts a doodle. */
const INTERACTIVE = "button, a, input, textarea, select, label, [role='radio'], [role='button'], [contenteditable], dialog";

// Whether the page has been painted on, and a counter that clears it. Shared with the buttons under the book.
let inked = false;
let clears = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
const setInked = (v: boolean) => { if (inked !== v) { inked = v; emit(); } };

/** True once there's a doodle on the page. */
export function useDoodleInked(): boolean {
  return useSyncExternalStore(subscribe, () => inked, () => false);
}
function useClears(): number {
  return useSyncExternalStore(subscribe, () => clears, () => 0);
}

/** Wipe the doodle page clean. */
export function clearDoodles() {
  clears += 1;
  inked = false;
  emit();
}

/** Download the doodle as a PNG on the page's paper color. */
export async function saveDoodle(paper: string) {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-doodle-canvas]");
  if (!canvas) throw new Error("no doodle");
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0);
  const blob = await new Promise<Blob | null>((r) => out.toBlob(r, "image/png"));
  if (!blob) throw new Error("no image");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hue-are-you-doodle.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * A blank sheet to doodle on. Once the brush has paint on it (picked from the
 * paint palette), pressing and dragging anywhere on the page paints a stroke
 * in that color. Doodles aren't kept after a reload.
 */
export function DoodleSurface({ children, className }: { children?: ReactNode; className?: string }) {
  const paint = useBrushPaint();
  const cleared = useClears();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<{ id: number; x: number; y: number; mx: number; my: number; t: number; w: number } | null>(null);

  // Match the canvas to the page in real pixels, keeping what's been drawn.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * dpr), h = Math.round(height * dpr);
      if (!w || !h || (canvas.width === w && canvas.height === h)) return;
      const keep = canvas.width && canvas.height ? document.createElement("canvas") : null;
      if (keep) {
        keep.width = canvas.width; keep.height = canvas.height;
        keep.getContext("2d")?.drawImage(canvas, 0, 0);
      }
      canvas.width = w; canvas.height = h;
      if (keep) canvas.getContext("2d")?.drawImage(keep, 0, 0, keep.width, keep.height, 0, 0, w, h);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }, [cleared]);

  function point(e: PointerEvent) {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height, scale: canvas.width / r.width };
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!paint || e.button !== 0 || !canvasRef.current) return;
    if ((e.target as Element).closest(INTERACTIVE)) return;
    e.preventDefault(); // no text selection while painting
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, scale } = point(e);
    const w = 6 * scale;
    stroke.current = { id: e.pointerId, x, y, mx: x, my: y, t: e.timeStamp, w };
    setInked(true);
    // A dab where the brush lands.
    const ctx = canvasRef.current.getContext("2d")!;
    ctx.fillStyle = paint;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(x, y, w / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const s = stroke.current;
    if (!s || s.id !== e.pointerId || !paint || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    const { x, y, scale } = point(e);
    // Faster strokes run thinner, like a real brush.
    const dist = Math.hypot(x - s.x, y - s.y) / scale;
    const speed = dist / Math.max(1, e.timeStamp - s.t);
    const target = Math.max(2.5, Math.min(8, 8 - speed * 2.2)) * scale;
    const w = s.w + (target - s.w) * 0.35;
    const mx = (s.x + x) / 2, my = (s.y + y) / 2;
    ctx.strokeStyle = paint;
    ctx.globalAlpha = 0.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(s.mx, s.my);
    ctx.quadraticCurveTo(s.x, s.y, mx, my);
    ctx.stroke();
    stroke.current = { id: s.id, x, y, mx, my, t: e.timeStamp, w };
  }

  function end(e: PointerEvent<HTMLDivElement>) {
    if (stroke.current?.id === e.pointerId) stroke.current = null;
  }

  return (
    <div
      className={className}
      data-doodle={paint ? "on" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <canvas ref={canvasRef} data-doodle-canvas aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />
      {children}
    </div>
  );
}
