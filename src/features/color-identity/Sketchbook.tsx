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
import { ColorMixer } from "./ColorMixer";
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
                        note="Mix it until it feels right. It doesn't have to be your favourite forever."
                        whyQuestion="why this one?"
                        initialHex={draft.drawnHex ?? DEFAULT_DRAWN}
                        initialWhy={draft.drawnWhy}
                        nextLabel="Next color"
                        onNext={(hex, why) => { updateDraft({ drawnHex: hex, drawnWhy: why }); turnTo(1); }}
                      />
                    )}
                    {name === "avoid" && (
                      <ColorPage
                        headingRef={setHeading}
                        question="and the color you're least drawn to?"
                        note="The one you'd skip, avoid, or just don't get along with at the moment."
                        whyQuestion="why not this one?"
                        initialHex={draft.avoidHex ?? DEFAULT_AVOID}
                        initialWhy={draft.avoidWhy}
                        nextLabel="See my palette"
                        onBack={() => turnTo(0)}
                        onNext={(hex, why) => {
                          updateDraft({ avoidHex: hex, avoidWhy: why, completedAt: new Date().toISOString() });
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
          <div className="absolute inset-0" onClick={() => setOpen(true)}>
            <PencilBox shade={COVER} paper={PAGE_PAPER} seed={5} radius={8} />
            <div className="relative flex h-full flex-col items-center justify-center gap-10 px-6">
              <div className="relative -rotate-1 px-8 py-7 sm:px-16 sm:py-12">
                <PencilBox paper={PAGE_PAPER} seed={12} radius={3} />
                <h1 className="relative font-display text-[clamp(3.5rem,11vw,8rem)]">hue are you?</h1>
              </div>
              <Button size="lg" className="min-w-40 text-lg" onClick={(e) => { e.stopPropagation(); setOpen(true); }}>
                Open
              </Button>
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

const PROMPTS = [
  "It reminds me of ",
  "It makes me feel ",
  "I associate it with ",
  "I find it too ",
  "It feels like ",
  "I don't know why, I just do.",
];

interface ColorPageProps {
  headingRef: (el: HTMLHeadingElement | null) => void;
  question: string;
  note: string;
  whyQuestion: string;
  initialHex: Hex;
  initialWhy: string;
  nextLabel: string;
  onBack?: () => void;
  onNext: (hex: Hex, why: string) => void;
}

/** One page: pick and mix a color, and say why, side by side. */
function ColorPage({ headingRef, question, note, whyQuestion, initialHex, initialWhy, nextLabel, onBack, onNext }: ColorPageProps) {
  const [hex, setHex] = useState<Hex>(initialHex);
  const [why, setWhy] = useState(initialWhy);
  const [error, setError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const areaId = useId();

  function addPrompt(prompt: string) {
    setWhy(why.trim() ? `${why.trim()} ${prompt}` : prompt);
    setError(null);
    areaRef.current?.focus();
    requestAnimationFrame(() => {
      const el = areaRef.current;
      if (el) el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  function next() {
    const trimmed = why.trim();
    if (!trimmed) {
      setError("Write a few words, or pick “I don't know why, I just do.”");
      areaRef.current?.focus();
      return;
    }
    onNext(hex, trimmed.slice(0, 600));
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-14">
      {/* The color */}
      <section className="flex flex-1 flex-col gap-3 short:gap-2 sm:gap-4 lg:h-full lg:min-h-0" aria-labelledby={`${areaId}-q`}>
        <div className="flex shrink-0 flex-col gap-2">
          <h1 id={`${areaId}-q`} ref={headingRef} tabIndex={-1} className="font-display text-[2rem] outline-none short:text-[1.6rem] sm:text-[2.75rem] lg:text-5xl">{question}</h1>
          <p className="hidden max-w-md text-sm leading-relaxed text-ink-soft sm:block">{note}</p>
        </div>
        {/* The paint takes whatever height is left on the page (absolutely placed so it never forces a scroll). */}
        <div className="relative min-h-[56px] flex-1">
          <PaintSwatch hex={hex} className="absolute inset-0 m-auto h-full max-h-[300px] w-full" />
        </div>
        <p className="-mt-1 shrink-0 text-center text-sm text-ink-soft short:hidden" aria-live="polite">
          <span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}
        </p>
        <div className="shrink-0">
          <ColorMixer value={hex} onChange={setHex} />
        </div>
      </section>

      {/* The why */}
      <section className="flex shrink-0 flex-col gap-3 lg:h-full lg:justify-center lg:gap-4 lg:border-l lg:border-dashed lg:border-ink/20 lg:pl-14" aria-labelledby={`${areaId}-why`}>
        <h2 id={`${areaId}-why`} className="font-display text-[2rem] short:text-[1.6rem] sm:text-[2.75rem] lg:text-5xl">{whyQuestion}</h2>
        <p className="hidden max-w-md text-sm leading-relaxed text-ink-soft lg:block">Whatever comes to mind. A memory, a place, a feeling. A sentence is plenty.</p>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="group" aria-label="Ways to start">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => addPrompt(p)}
              className="shrink-0 rounded-full border border-dashed border-ink/35 px-3 py-1 text-sm text-ink-soft transition-[color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-solid hover:border-ink/60 hover:text-ink active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {p.trim()}{p.endsWith(" ") ? "…" : ""}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={areaId} className="sr-only">{whyQuestion}</label>
          <textarea
            id={areaId}
            ref={areaRef}
            value={why}
            maxLength={600}
            onChange={(e) => { setWhy(e.target.value); setError(null); }}
            placeholder="It reminds me of…"
            aria-invalid={error ? true : undefined}
            aria-describedby={`${areaId}-msg`}
            className={cn(
              // Ruled like a notebook page: three lines on a phone, six on a big screen.
              "h-[6.75rem] short:h-[4.5rem] w-full resize-none border-0 bg-transparent px-1 text-lg leading-[2.25rem] text-ink outline-none placeholder:text-ink-soft/60 lg:h-[13.5rem]",
              "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),var(--line)_calc(2.25rem-1px),var(--line)_2.25rem)]",
              "focus-visible:bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),rgb(47_43_39/0.35)_calc(2.25rem-1px),rgb(47_43_39/0.35)_2.25rem)]",
            )}
          />
          <p id={`${areaId}-msg`} className={cn("text-xs", error ? "text-[#a33a2a]" : "text-ink-soft tabular-nums short:sr-only")}>
            {error ?? `${why.length} / 600`}
          </p>
        </div>
        <div className="flex items-center gap-5">
          <Button size="lg" onClick={next}>{nextLabel}</Button>
          {onBack ? <Button variant="quiet" onClick={onBack}>Previous page</Button> : null}
        </div>
      </section>
    </div>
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
        <PaletteEntry hex={drawn} label="drawn to" why={draft.drawnWhy} tilt="-2deg" />
        <PaletteEntry hex={avoid} label="not for me" why={draft.avoidWhy} tilt="1.5deg" />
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
        <IdentityCard ref={cardRef} drawnHex={drawn} avoidHex={avoid} drawnWhy={draft.drawnWhy} avoidWhy={draft.avoidWhy} dateLabel={dateLabel} />
      </div>
    </div>
  );
}

function PaletteEntry({ hex, label, why, tilt }: { hex: Hex; label: string; why: string; tilt: string }) {
  const hand = handwrittenClass(why) === "font-display";
  return (
    <figure className="flex min-h-0 flex-row gap-4 md:flex-col md:justify-center md:gap-5">
      <div className="flex min-h-0 w-2/5 shrink-0 items-center justify-center md:h-[min(42vh,340px)] md:w-full md:shrink">
        <PaintSwatch hex={hex} className="h-auto max-h-full w-full md:h-full md:w-auto md:max-w-full" style={{ rotate: tilt }} />
      </div>
      <figcaption className="flex min-w-0 flex-col justify-center gap-1.5 md:gap-2">
        <span className="font-display text-3xl sm:text-4xl">{label}</span>
        <span className="text-sm text-ink-soft"><span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}</span>
        <blockquote className={cn("line-clamp-4 max-w-md text-ink md:line-clamp-3", hand ? "font-display text-2xl leading-[1.15] sm:text-3xl" : "text-base leading-snug sm:text-lg")}>
          {why}
        </blockquote>
      </figcaption>
    </figure>
  );
}

