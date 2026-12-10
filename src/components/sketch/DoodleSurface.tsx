"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useBrushCleanings, useBrushPaint } from "@/lib/cursor/brush-cursor";

/** Anything you'd press, type in or pick from never starts a doodle. */
const INTERACTIVE = "button, a, input, textarea, select, label, [role='radio'], [role='button'], [contenteditable], dialog";

/**
 * A sheet that can be doodled on. Once the brush has paint on it, pressing
 * and dragging on an empty bit of the page paints a stroke in that color,
 * under the page's words and controls. Doodles live only while the page is
 * open: they aren't saved.
 */
export function DoodleSurface({ children, className, enabled = true }: { children: ReactNode; className?: string; enabled?: boolean }) {
  const brush = useBrushPaint();
  const paint = enabled ? brush : null;
  const cleanings = useBrushCleanings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The wash count when this page was last painted on: a wash (start over) clears it too.
  const [inkedAt, setInkedAt] = useState<number | null>(null);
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

  function wipe() {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setInkedAt(null);
  }

  // Washing the brush (start over) wipes the page.
  useEffect(() => {
    if (!cleanings) return;
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }, [cleanings]);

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
    setInkedAt(cleanings);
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
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />
      {children}
      {inkedAt === cleanings ? (
        <button
          type="button"
          onClick={wipe}
          className="absolute right-10 bottom-1 z-[3] rounded-sm px-1.5 py-0.5 text-xs text-ink-soft underline decoration-wavy decoration-ink/30 underline-offset-[3px] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-ink sm:right-12"
        >
          clear doodles
        </button>
      ) : null}
    </div>
  );
}
