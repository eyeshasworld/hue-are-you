"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Hex } from "@/types";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { describeColor } from "@/lib/utils/color";
import { handwrittenClass } from "@/lib/utils/typography";
import { cn } from "@/lib/utils/cn";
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
                        whyQuestion="why this one?"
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
                        question="and the color you're least drawn to?"
                        whyQuestion="why not this one?"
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
                        onStartOver={() => { clearDraft(); turnTo(0); }}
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
    <div className="absolute inset-0">
      <PencilBox paper={PAGE_PAPER} seed={seed} radius={5} />
      {/* Content sits below the strip the spiral is punched through, and fits the page. */}
      <div className="absolute inset-x-0 top-6 bottom-0 overflow-y-auto overscroll-contain px-4 pt-5 pb-6 sm:px-10 sm:pt-8 lg:px-14">
        {children}
      </div>
      <p className="absolute right-4 bottom-2 text-xs text-ink-soft tabular-nums sm:right-6" aria-hidden="true">{number}</p>
    </div>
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

type FieldError = { field: "name" | "why"; text: string } | null;

/**
 * One page: mix a color, give it a name, and write why, like a journal entry.
 * The page never scrolls: the paint and the writing space share whatever
 * height is left once the fixed parts are placed.
 */
function ColorPage({ headingRef, question, whyQuestion, initialHex, initialName, initialWhy, nextLabel, onBack, onNext }: ColorPageProps) {
  const [hex, setHex] = useState<Hex>(initialHex);
  const [name, setName] = useState(initialName);
  const [why, setWhy] = useState(initialWhy);
  const [error, setError] = useState<FieldError>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  function next() {
    const n = name.trim(), w = why.trim();
    if (!n) {
      setError({ field: "name", text: "Give your color a name first." });
      nameRef.current?.focus();
      return;
    }
    if (!w) {
      setError({ field: "why", text: "Write a few words. Whatever comes to mind is enough." });
      areaRef.current?.focus();
      return;
    }
    onNext(hex, n.slice(0, NAME_MAX), w.slice(0, 600));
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
        className="min-h-[120px] flex-[3] lg:col-start-1 lg:row-start-2 lg:min-h-0"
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
              aria-invalid={error?.field === "name" ? true : undefined}
              aria-describedby={error?.field === "name" ? `${id}-err` : undefined}
              className={cn(
                "h-11 w-full min-w-0 border-0 border-b border-dashed border-ink/30 bg-transparent px-0.5 text-ink outline-none placeholder:font-display placeholder:text-ink-soft/55 focus-visible:border-solid focus-visible:border-ink/70 aria-invalid:border-[#a33a2a]",
                name && handwrittenClass(name) === "font-sans" ? "font-sans text-xl" : "font-display text-[2rem]",
              )}
            />
          </div>
          <HexField value={hex} onChange={setHex} />
        </div>
        <ColorMixer value={hex} onChange={setHex} />
      </div>

      {/* The why: just the question, then free writing on the page. */}
      <section className="flex min-h-0 flex-[2] flex-col gap-1.5 sm:gap-3 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-dashed lg:border-ink/20 lg:pl-10" aria-labelledby={`${id}-why`}>
        <h2 id={`${id}-why`} className={cn(heading, "shrink-0")}>{whyQuestion}</h2>
        <label htmlFor={`${id}-area`} className="sr-only">{whyQuestion}</label>
        <textarea
          id={`${id}-area`}
          ref={areaRef}
          value={why}
          maxLength={600}
          onChange={(e) => { setWhy(e.target.value); if (error?.field === "why") setError(null); }}
          placeholder="start writing here…"
          aria-invalid={error?.field === "why" ? true : undefined}
          aria-describedby={error?.field === "why" ? `${id}-err` : undefined}
          className="min-h-[3.25rem] w-full flex-1 resize-none border-0 bg-transparent p-0.5 text-lg leading-relaxed text-ink outline-none placeholder:text-ink-soft/50 focus-visible:placeholder:text-ink-soft/30 sm:text-xl"
        />
        {error ? <p id={`${id}-err`} className="shrink-0 text-sm text-[#a33a2a]" role="alert">{error.text}</p> : null}
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
          <Button size="lg" onClick={next}>{nextLabel}</Button>
          {onBack ? <Button variant="quiet" onClick={onBack}>Previous page</Button> : null}
        </div>
      </section>
    </div>
  );
}

const NAME_MAX = 40;

/* ------------------------------------------------------------------ */

function PalettePage({ headingRef, draft, onEdit, onStartOver }: {
  headingRef: (el: HTMLHeadingElement | null) => void;
  draft: IdentityDraft;
  onEdit: () => void;
  onStartOver: () => void;
}) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState("");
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

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 sm:gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-[2.5rem] outline-none sm:text-6xl">your palette.</h1>
        <p className="text-sm text-ink-soft">{dateLabel}</p>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-2 gap-4 md:grid-cols-2 md:grid-rows-1 md:gap-14">
        <PaletteEntry hex={drawn} label="drawn to" name={draft.drawnName} why={draft.drawnWhy} tilt="-2deg" />
        <PaletteEntry hex={avoid} label="not for me" name={draft.avoidName} why={draft.avoidWhy} tilt="1.5deg" />
      </div>

      <div className="flex flex-col gap-2 border-t border-dashed border-ink/25 pt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button size="lg" onClick={save}>Save as image</Button>
          <Button size="lg" variant="secondary" onClick={share}>Share link</Button>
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

function PaletteEntry({ hex, label, name, why, tilt }: { hex: Hex; label: string; name: string; why: string; tilt: string }) {
  return (
    <figure className="flex min-h-0 flex-row gap-4 md:flex-col md:justify-center md:gap-4">
      <div className="flex min-h-0 w-2/5 shrink-0 items-center justify-center md:h-[min(36vh,320px)] md:w-full md:shrink">
        <PaintSwatch hex={hex} className="h-auto max-h-full w-full md:h-full md:w-auto md:max-w-full" style={{ rotate: tilt }} />
      </div>
      <figcaption className="flex min-w-0 flex-col justify-center gap-1 md:gap-1.5">
        <span className="text-sm text-ink-soft">{label}</span>
        {name ? (
          <span className={cn("line-clamp-2 break-words text-ink", handwrittenClass(name) === "font-display" ? "font-display text-3xl leading-[1] sm:text-[2.6rem]" : "text-2xl font-semibold leading-tight sm:text-3xl")}>
            {name}
          </span>
        ) : null}
        <span className="text-sm text-ink-soft"><span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}</span>
        <blockquote className="line-clamp-3 max-w-md text-base leading-snug text-ink sm:text-lg">{why}</blockquote>
      </figcaption>
    </figure>
  );
}
