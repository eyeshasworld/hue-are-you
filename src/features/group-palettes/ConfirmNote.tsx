"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PAGE_PAPER } from "@/components/sketch/kit";
import { Button } from "@/components/ui/Button";

/** A small drawn note that checks before something can't be undone. Esc, a click outside, or "keep it" closes it. */
export function ConfirmNote({ open, title, children, confirm, onConfirm, onClose }: {
  open: boolean; title: string; children: ReactNode; confirm: string; onConfirm: () => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="gentle-note m-auto w-[min(88vw,400px)] overflow-visible bg-transparent p-0 text-ink"
    >
      <div className="relative -rotate-1 px-7 pt-7 pb-6">
        <PencilBox paper={PAGE_PAPER} seed={37} radius={6} />
        <div className="relative flex flex-col items-start gap-3">
          <h2 id={titleId} className="font-display text-[2rem] leading-[1.05] [overflow-wrap:anywhere]">{title}</h2>
          <div className="leading-relaxed">{children}</div>
          <div className="mt-1 flex flex-wrap gap-3">
            {/* The safe choice comes first and gets the focus. */}
            <Button autoFocus onClick={onClose}>keep it</Button>
            <Button onClick={onConfirm}>{confirm}</Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
