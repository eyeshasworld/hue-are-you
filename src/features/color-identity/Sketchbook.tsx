"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Hex } from "@/types";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { DoodleSurface } from "@/components/sketch/DoodleSurface";
import { handwrittenClass } from "@/lib/utils/typography";
import { cn } from "@/lib/utils/cn";
import { setBrushPaint } from "@/lib/cursor/brush-cursor";
import { ColorMixer, HexField } from "./ColorMixer";
import { ColorRing } from "./ColorRing";
import { IdentityCard } from "./IdentityCard";
import { downloadCard, sharePath } from "./download-card";
import { clearDraft, updateDraft, useIdentityDraft, type IdentityDraft } from "./draft-store";

const FLIP_MS = 850;
const PAGES = ["drawn", "avoid", "palette"] as const;

const DEFAULT_DRAWN: Hex = "#7f8c5a";
const DEFAULT_AVOID: Hex = "#c9a03a";

/** Colored-pencil browns for the cover board (the founder's pick). */
const COVER = { light: "#b98656", dark: "#6f4724" };
const PAGE_PAPER = "#fbf8f1";
/** A neutral, slightly warm sticky note for writing the why. */
const STICKY = { light: "#efe7d4", dark: "#ddd0b2" };

/**
 * The whole personal-identity experience as a drawn, top-bound sketchbook.
 * Closed on the page, its cover flips up to open it, and each answer is a
 * page that flips up and over the spiral to reveal the next. Every page fits
 * the screen: nothing scrolls.
 */
export function Sketchbook({ startOpen = false }: { startOpen?: boolean }) {
  const draft = useIdentityDraft();
  const [open, setOpen] = useState(startOpen);
  const [page, setPage] = useState(0);
  const headings = useRef<Array<HTMLHeadingElement | null>>([]);

  // After a flip lands, hand focus to the new page's question.
  useEffect(() => {
    if (!open) return;
    const delay = startOpen && page === 0 ? 0 : FLIP_MS;
    const t = window.setTimeout(() => headings.current[page]?.focus({ preventScroll: true }), delay);
    return () => window.clearTimeout(t);
  }, [open, page, startOpen]);

  const turnTo = (next: number) => setPage(Math.max(0, Math.min(PAGES.length - 1, next)));

  return (
    <div className="book-stage flex h-dvh shrink-0 items-center justify-center overflow-hidden px-3 py-5 sm:px-8 sm:py-8">
      <div className="book relative h-full w-full max-w-[1140px] lg:max-h-[880px]" data-open={open}>
        {/* Drawn shadow, the back board and the edges of the page block, so the book has weight. */}
        <div aria-hidden="true" className="absolute inset-0 translate-x-[10px] translate-y-[12px]">
          <PencilBox shade={{ light: "#b9b0a2", dark: "#7d7468" }} outline={false} seed={41} radius={10} />
        </div>
        <div aria-hidden="true" className="absolute inset-0 translate-y-[9px]">
          <PencilBox shade={COVER} paper={PAGE_PAPER} seed={23} radius={8} />
        </div>
        <div aria-hidden="true" className="absolute inset-x-[3px] top-0 bottom-0 translate-y-[4px]">
          <PencilBox paper={PAGE_PAPER} seed={17} radius={5} />
        </div>

        {/* Pages: the last page first, so earlier pages sit on top. */}
        {draft
          ? [...PAGES].reverse().map((name) => {
              const i = PAGES.indexOf(name);
              const setHeading = (el: HTMLHeadingElement | null) => { headings.current[i] = el; };
              return (
                <Leaf key={name} flipped={i < page} hidden={i > page + 1 || !open} active={open && i === page} z={10 + PAGES.length - i}>
                  <PageFrame number={i + 1} seed={i * 7 + 3}>
                    {name === "drawn" && (
                      <ColorPage
                        headingRef={setHeading}
                        question="what color are you most drawn to right now?"
                        whyQuestion="what does it make you feel or remember?"
                        initialHex={draft.drawnHex ?? DEFAULT_DRAWN}
                        initialName={draft.drawnName}
                        initialWhy={draft.drawnWhy}
                        nextLabel="Next color"
                        onNext={(hex, name, why) => { updateDraft({ drawnHex: hex, drawnName: name, drawnWhy: why }); turnTo(1); }}
                      />
                    )}
                    {name === "avoid" && (
                      <ColorPage
                        headingRef={setHeading}
                        question="what's the color you're least drawn to?"
                        whyQuestion="what puts you off it?"
                        initialHex={draft.avoidHex ?? DEFAULT_AVOID}
                        initialName={draft.avoidName}
                        initialWhy={draft.avoidWhy}
                        nextLabel="See my palette"
                        onBack={() => turnTo(0)}
                        onNext={(hex, name, why) => {
                          updateDraft({ avoidHex: hex, avoidName: name, avoidWhy: why, completedAt: new Date().toISOString() });
                          turnTo(2);
                        }}
                      />
                    )}
                    {name === "palette" && draft.drawnHex && draft.avoidHex && (
                      <PalettePage
                        headingRef={setHeading}
                        draft={draft}
                        onEdit={() => turnTo(0)}
                        onStartOver={() => { clearDraft(); setBrushPaint(null); turnTo(0); }}
                      />
                    )}
                  </PageFrame>
                </Leaf>
              );
            })
          : null}

        {/* The cover: the title, and a button to open it. */}
        <Leaf flipped={open} hidden={false} active={!open} z={50} back="cover">
          {/* Click anywhere on the book to open it; the soft "click to open" is the real button for keyboards. */}
          <div className="group absolute inset-0" onClick={() => setOpen(true)}>
            <PencilBox shade={COVER} paper={PAGE_PAPER} seed={5} radius={8} />
            <div className="relative flex h-full flex-col items-center justify-center gap-8 px-6">
              <div className="relative -rotate-1 px-8 py-7 sm:px-16 sm:py-12">
                <PencilBox paper={PAGE_PAPER} seed={12} radius={3} />
                <h1 className="relative font-display text-[clamp(3.5rem,11vw,8rem)]">hue are you?</h1>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpen(true); }}
                className="rounded-sm px-2 py-1 text-lg text-[#4a3220]/85 outline-none transition-colors duration-200 group-hover:text-[#4a3220] focus-visible:text-[#4a3220] focus-visible:underline focus-visible:decoration-wavy focus-visible:underline-offset-4 sm:text-xl"
              >
                click to open
              </button>
            </div>
          </div>
        </Leaf>

        <div className="pointer-events-none absolute inset-x-5 -top-[18px] z-[90] h-9 sm:inset-x-10">
          <PencilSpiral className="h-full w-full overflow-visible" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Leaf({ flipped, hidden, active, z, back = "page", children }: {
  flipped: boolean; hidden: boolean; active: boolean; z: number; back?: "page" | "cover"; children: ReactNode;
}) {
  return (
    <div
      className="leaf"
      data-flipped={flipped}
      data-hidden={hidden && !flipped}
      // A leaf that's turned or waiting underneath can't be focused or clicked.
      inert={!active}
      style={{ zIndex: flipped ? z + 20 : z }}
    >
      <div className="leaf-front">{children}</div>
      {/* The back of the sheet, seen for a moment as it turns. */}
      <div className="leaf-back" aria-hidden="true">
        {back === "cover" ? (
          <PencilBox shade={{ light: "#d8bf9c", dark: "#a98257" }} paper={PAGE_PAPER} seed={77} radius={8} />
        ) : (
          <PencilBox paper="#f6f2e9" seed={88} radius={5} />
        )}
      </div>
    </div>
  );
}

function PageFrame({ number, seed, children }: { number: number; seed: number; children: ReactNode }) {
  return (
    // Once a paint is picked, the page itself can be doodled on (under the words and controls).
    <DoodleSurface className="absolute inset-0">
      <PencilBox paper={PAGE_PAPER} seed={seed} radius={5} />
      {/* Content sits below the strip the spiral is punched through, and fits the page. */}
      <div className="absolute inset-x-0 top-6 bottom-0 z-[2] overflow-y-auto overscroll-contain px-4 pt-5 pb-6 sm:px-10 sm:pt-8 lg:px-14">
        {children}
      </div>
      <p className="absolute right-4 bottom-2 z-[2] text-xs text-ink-soft tabular-nums sm:right-6" aria-hidden="true">{number}</p>
    </DoodleSurface>
  );
}

/* ------------------------------------------------------------------ */

interface ColorPageProps {
  headingRef: (el: HTMLHeadingElement | null) => void;
  question: string;
  whyQuestion: string;
  initialHex: Hex;
  initialName: string;
  initialWhy: string;
  nextLabel: string;
  onBack?: () => void;
  onNext: (hex: Hex, name: string, why: string) => void;
}

type FieldError = { field: "name" | "why" } | null;

const REMINDERS = {
  name: { title: "name it first", body: "Give your color a name, anything that feels right. It's how you'll know it in your palette." },
  why: { title: "one more thing", body: "Your why is what makes this palette yours. A few words, even just a feeling, is enough to turn the page." },
} as const;

/**
 * One page: mix a color, give it a name, and write why, like a journal entry.
 * The page never scrolls: the paint and the writing space share whatever
 * height is left once the fixed parts are placed.
 */
function ColorPage({ headingRef, question, whyQuestion, initialHex, initialName, initialWhy, nextLabel, onBack, onNext }: ColorPageProps) {
  const [hex, setHexState] = useState<Hex>(initialHex);
  // Picking a paint dips the cursor's brush in it.
  const setHex = (next: Hex) => { setHexState(next); setBrushPaint(next); };
  const [name, setName] = useState(initialName);
  const [why, setWhy] = useState(initialWhy);
  const [error, setError] = useState<FieldError>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  function next() {
    const n = name.trim(), w = why.trim();
    if (!n) {
      setError({ field: "name" });
      return;
    }
    if (!w) {
      setError({ field: "why" });
      return;
    }
    onNext(hex, n.slice(0, NAME_MAX), w.slice(0, 600));
  }

  function closeReminder() {
    const field = error?.field;
    setError(null);
    // Back to the field that needs words.
    requestAnimationFrame(() => (field === "name" ? nameRef.current : areaRef.current)?.focus());
  }

  const heading = "font-display outline-none text-[2.2rem] leading-[0.95] short:text-[1.8rem] sm:text-[2.8rem] lg:text-[min(3.75rem,8.2vh)]";

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 sm:gap-4 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(220px,250px)_minmax(0,0.9fr)] lg:gap-x-12 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-y-[3vh]">
      <h1 id={`${id}-q`} ref={headingRef} tabIndex={-1} className={cn(heading, "shrink-0 lg:col-span-2")}>{question}</h1>

      {/* The paint ring, with the person's own paint pooled in the middle. Takes whatever height is left. */}
      <ColorRing
        value={hex}
        onChange={setHex}
        paintLabel={`${name.trim() || "Your color"}, ${hex.toUpperCase()}`}
        className="min-h-[96px] flex-[3] lg:col-start-1 lg:row-start-2 lg:min-h-0"
      />

      {/* Name it, its HEX, and fine mixing. */}
      <div className="flex shrink-0 flex-col gap-2 lg:col-start-2 lg:row-start-2 lg:justify-center lg:gap-5">
        <div className="flex items-end gap-3 lg:flex-col lg:items-stretch">
          <div className="flex min-w-0 flex-1 flex-col">
            <label htmlFor={`${id}-name`} className="sr-only">Give your color a name</label>
            <input
              id={`${id}-name`}
              ref={nameRef}
              value={name}
              maxLength={NAME_MAX}
              onChange={(e) => { setName(e.target.value); if (error?.field === "name") setError(null); }}
              placeholder="name your color"
              autoComplete="off"
              spellCheck={false}
              className={cn(
                "h-11 w-full min-w-0 border-0 bg-transparent px-0.5 text-ink outline-none placeholder:font-display placeholder:text-ink-soft/60 focus-visible:placeholder:text-ink-soft/35",
                name && handwrittenClass(name) === "font-sans" ? "font-sans text-xl" : "font-display text-[2rem]",
              )}
            />
          </div>
          <HexField value={hex} onChange={setHex} />
        </div>
        <ColorMixer value={hex} onChange={setHex} />
      </div>

      {/* The why: just the question, then free writing on the page. */}
      <section className="flex min-h-min flex-[2] flex-col gap-1.5 lg:min-h-0 sm:gap-3 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:pl-4" aria-labelledby={`${id}-why`}>
        <h2 id={`${id}-why`} className="shrink-0 font-display text-[1.75rem] leading-[0.95] outline-none short:text-[1.45rem] sm:text-[2.4rem] lg:text-[min(3rem,6.6vh)]">{whyQuestion}</h2>
        <label htmlFor={`${id}-area`} className="sr-only">{whyQuestion}</label>
        {/* A neutral sticky note, taped to the page, so it's clear where to write. */}
        <div className="sticky-note relative flex min-h-[4.5rem] flex-1 short:min-h-[3.75rem] rotate-[0.8deg] lg:max-h-[min(340px,48vh)]">
          <PencilBox shade={STICKY} paper={PAGE_PAPER} seed={64} radius={2} />
          <span aria-hidden="true" className="absolute -top-2.5 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 -rotate-2 bg-[#e8dfcc]/80 shadow-[0_1px_0_rgb(47_43_39/0.12)]" />
          <textarea
            id={`${id}-area`}
            ref={areaRef}
            value={why}
            maxLength={600}
            onChange={(e) => { setWhy(e.target.value); if (error?.field === "why") setError(null); }}
            className="relative min-h-0 w-full flex-1 resize-none border-0 bg-transparent px-4 pt-4 pb-3 text-lg leading-relaxed text-ink outline-none sm:px-5 sm:pt-5 sm:text-xl"
          />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
          <Button size="lg" onClick={next}>{nextLabel}</Button>
          {onBack ? <Button variant="quiet" onClick={onBack}>Previous page</Button> : null}
        </div>
      </section>

      <GentleNote open={error !== null} title={error ? REMINDERS[error.field].title : ""} onClose={closeReminder}>
        {error ? REMINDERS[error.field].body : ""}
      </GentleNote>
    </div>
  );
}

const NAME_MAX = 40;

/** A small drawn note that asks, kindly, for what's missing. A native modal dialog: Esc or the button closes it. */
function GentleNote({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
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
      className="gentle-note m-auto w-[min(88vw,380px)] overflow-visible bg-transparent p-0 text-ink"
    >
      <div className="relative -rotate-1 px-7 pt-7 pb-6">
        <PencilBox paper={PAGE_PAPER} seed={31} radius={6} />
        <div className="relative flex flex-col items-start gap-3">
          <h2 id={titleId} className="font-display text-3xl">{title}</h2>
          <p className="text-base leading-relaxed">{children}</p>
          <Button className="mt-1" onClick={onClose}>Okay</Button>
        </div>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ */

function PalettePage({ headingRef, draft, onEdit, onStartOver }: {
  headingRef: (el: HTMLHeadingElement | null) => void;
  draft: IdentityDraft;
  onEdit: () => void;
  onStartOver: () => void;
}) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState("");
  const [opened, setOpened] = useState([false, false]);
  const drawn = draft.drawnHex!, avoid = draft.avoidHex!;
  const date = draft.completedAt ? new Date(draft.completedAt) : new Date();
  const dateLabel = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  async function save() {
    if (!cardRef.current) return;
    setStatus("Making your image…");
    try {
      await downloadCard(cardRef.current);
      setStatus("Saved. Check your downloads.");
    } catch {
      setStatus("Couldn't make the image in this browser. Try a screenshot instead.");
    }
  }

  async function share() {
    const url = `${window.location.origin}${sharePath(drawn, avoid)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "hue are you?", text: "My two colors right now", url });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied. It shows your two colors, not your words.");
      }
    } catch {
      // Share sheet closed: nothing to report.
    }
  }

  const entries = [
    { hex: drawn, name: draft.drawnName, label: "drawn to", why: draft.drawnWhy },
    { hex: avoid, name: draft.avoidName, label: "not for me", why: draft.avoidWhy },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-[2.25rem] outline-none short:text-[2rem] sm:text-6xl">your palette.</h1>
        <p className="text-sm text-ink-soft">{dateLabel}</p>
      </div>

      {/* Like a page of paint samples: sparse, small, each one labelled. Tap one to read why. */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-3 sm:gap-4">
        <ul className="flex items-start justify-center gap-x-[clamp(1.5rem,9vw,8rem)]">
          {entries.map((e, i) => (
            <PaletteEntry
              key={e.label}
              number={i + 1}
              {...e}
              open={opened[i]}
              onToggle={() => setOpened((o) => o.map((v, j) => (j === i ? !v : v)))}
            />
          ))}
        </ul>
        <p className="text-sm text-ink-soft" aria-hidden={opened.every(Boolean)}>
          {opened.some(Boolean) ? "\u00a0" : "tap a color to read why"}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button onClick={save}>Save as image</Button>
          <Button variant="secondary" onClick={share}>Share link</Button>
          <span className="flex gap-5 pl-1 text-sm sm:ml-auto">
            <Button variant="quiet" onClick={onEdit}>Change my answers</Button>
            <Button variant="quiet" onClick={onStartOver}>Start over</Button>
          </span>
        </div>
        <p className="min-h-5 text-sm text-ink-soft" role="status">{status}</p>
      </div>

      {/* The downloadable card, drawn off-screen. */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 w-[1080px]" aria-hidden="true">
        <IdentityCard ref={cardRef} drawnHex={drawn} avoidHex={avoid} drawnName={draft.drawnName} avoidName={draft.avoidName} drawnWhy={draft.drawnWhy} avoidWhy={draft.avoidWhy} dateLabel={dateLabel} />
      </div>
    </div>
  );
}

function PaletteEntry({ number, hex, name, label, why, open, onToggle }: {
  number: number; hex: Hex; name: string; label: string; why: string; open: boolean; onToggle: () => void;
}) {
  const whyId = useId();
  const title = name || label;
  return (
    <li className="flex w-[min(40vw,16rem)] flex-col items-center text-center">
      <span className="text-xs tracking-[0.2em] text-ink-soft tabular-nums">
        {String(number).padStart(2, "0")}<span className="tracking-normal"> · {label}</span>
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={whyId}
        className="group mt-2 flex flex-col items-center gap-1.5 rounded-xl px-2 pb-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <span
          className="block transition-[width] duration-500 ease-[var(--ease-out)]"
          style={{ width: open ? "min(20vh, 150px, 30vw)" : "min(14vh, 108px, 24vw)" }}
        >
          <PaintSwatch hex={hex} shape="dab" decorative className="h-auto w-full transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.04] group-active:scale-[0.98]" />
        </span>
        <span className={cn("max-w-full break-words", handwrittenClass(title) === "font-display" ? "font-display text-[1.75rem] leading-[1] sm:text-[2.1rem]" : "text-xl font-semibold leading-tight")}>
          {title}
        </span>
        <span className="sr-only">, {hex.toUpperCase()}{open ? ", hide why" : ", show why"}</span>
      </button>
      {/* The why unfolds under the color. */}
      <div
        id={whyId}
        className="grid w-full transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="pt-1 text-xs text-ink-soft"><span className="italic">hex</span> <span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span></p>
          <p className="max-h-[15vh] overflow-y-auto pt-3 sm:max-h-[24vh] text-base leading-snug text-ink sm:text-lg">{why}</p>
        </div>
      </div>
    </li>
  );
}
