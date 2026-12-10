"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Hex } from "@/types";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { PencilCurl } from "@/components/sketch/PencilCurl";
import { handwrittenClass } from "@/lib/utils/typography";
import { cn } from "@/lib/utils/cn";
import { describeColor } from "@/lib/utils/color";
import { setBrushPaint } from "@/lib/cursor/brush-cursor";
import { ColorMixer, HexOption } from "./ColorMixer";
import { ColorRing } from "./ColorRing";
import { IdentityCard } from "./IdentityCard";
import { downloadCard, sharePath } from "./download-card";
import { clearDraft, updateDraft, useIdentityDraft, type IdentityDraft } from "./draft-store";
import { identityKey, validateIdentity, type ColorIdentity } from "@/lib/ai/identity";

const FLIP_MS = 950;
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
  // Which way the last turn went, so the leaves that moved can turn from the corner that was picked up.
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const headings = useRef<Array<HTMLHeadingElement | null>>([]);

  // After a flip lands, hand focus to the new page's question.
  useEffect(() => {
    if (!open) return;
    const delay = startOpen && page === 0 ? 0 : FLIP_MS;
    const t = window.setTimeout(() => {
      const heading = headings.current[page];
      // On a computer, land in the sticky note so the caret is already blinking.
      const note = window.matchMedia("(pointer: fine)").matches
        ? heading?.closest(".leaf")?.querySelector<HTMLTextAreaElement>(".sticky-note textarea")
        : null;
      (note ?? heading)?.focus({ preventScroll: true });
    }, delay);
    return () => window.clearTimeout(t);
  }, [open, page, startOpen]);

  // Every page starts with a clean brush.
  const turnTo = (next: number) => {
    setBrushPaint(null);
    const to = Math.max(0, Math.min(PAGES.length - 1, next));
    if (to !== page) setTurn({ from: page, to });
    setPage(to);
  };

  return (
    <div className="book-stage flex h-dvh shrink-0 flex-col items-center justify-center overflow-hidden px-3 py-5 sm:px-8 sm:py-8">
      <div className="book relative min-h-0 w-full max-w-[1140px] flex-1 lg:max-h-[880px]" data-open={open}>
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
                <Leaf
                  key={name}
                  flipped={i < page}
                  hidden={i > page + 1 || !open}
                  active={open && i === page}
                  z={10 + PAGES.length - i}
                  turn={turnOf(i, turn)}
                >
                  <PageFrame seed={i * 7 + 3}>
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
                        whyQuestion="what is off putting about it?"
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
                        onBack={() => turnTo(1)}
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

        <div className="pointer-events-none absolute inset-x-2 -top-[26px] z-[90] h-[52px] sm:inset-x-3">
          <PencilSpiral className="h-full w-full overflow-visible" />
        </div>
      </div>
      {draft?.drawnHex && draft.avoidHex ? <PaletteActions shown={open && page === PAGES.length - 1} draft={draft} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Did leaf i move in the last turn? Forward turns are lifted by the right corner, backward ones by the left. */
function turnOf(i: number, turn: { from: number; to: number } | null): "right" | "left" | undefined {
  if (!turn) return undefined;
  if (turn.to > turn.from) return i >= turn.from && i < turn.to ? "right" : undefined;
  return i >= turn.to && i < turn.from ? "left" : undefined;
}

function Leaf({ flipped, hidden, active, z, back = "page", turn, children }: {
  flipped: boolean; hidden: boolean; active: boolean; z: number; back?: "page" | "cover"; turn?: "right" | "left"; children: ReactNode;
}) {
  return (
    <div
      className="leaf"
      data-flipped={flipped}
      data-hidden={hidden && !flipped}
      data-turn={turn}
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

function PageFrame({ seed, children }: { seed: number; children: ReactNode }) {
  return (
    <div className="absolute inset-0">
      <PencilBox paper={PAGE_PAPER} seed={seed} radius={5} />
      {/* Content sits below the strip the spiral is punched through, and fits the page. */}
      <div className="absolute inset-x-0 top-6 bottom-0 z-[2] overflow-y-auto overscroll-contain px-4 pt-5 pb-6 sm:px-10 sm:pt-8 lg:px-14">
        {children}
      </div>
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

type FieldError = { field: "name" | "why" } | null;

const REMINDERS = {
  name: { title: "name it first", body: "Give your color a name, anything that feels right. It's how you'll know it in your palette." },
  why: { title: "one more thing", body: "Your why is what makes this palette yours. A few words, even just a feeling, is good enough." },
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
    // Big screens: one grid with one spacing (--g) between the controls, the ring (in the middle) and the note, the whole set centered on the page.
    <div className="flex h-full min-h-0 flex-col gap-2.5 sm:gap-4 lg:grid lg:grid-cols-[minmax(210px,240px)_min(46vh,360px,28vw)_minmax(260px,420px)] lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:justify-center lg:gap-x-[var(--g)] lg:gap-y-0 lg:[--g:clamp(1.75rem,4vw,4rem)]">
      <h1 id={`${id}-q`} ref={headingRef} tabIndex={-1} className={cn(heading, "shrink-0 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:mb-[calc(var(--g)*0.8)]")}>{question}</h1>

      {/* The paint ring, with the person's own paint pooled in the middle. Takes whatever height is left. */}
      <ColorRing
        value={hex}
        onChange={setHex}
        paintLabel={`${name.trim() || "Your color"}, ${hex.toUpperCase()}`}
        className="min-h-[96px] flex-[3] lg:col-start-2 lg:row-start-3 lg:h-[min(46vh,360px,28vw)] lg:w-[min(46vh,360px,28vw)] lg:min-h-0 lg:flex-none"
      />

      {/* Name it, fine mixing, and (if wanted) an exact HEX. */}
      <div className="flex shrink-0 flex-col gap-2 lg:col-start-1 lg:row-start-3 lg:gap-5 lg:self-center">
        <div className="flex min-w-0 flex-col">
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
        <ColorMixer value={hex} onChange={setHex} />
        <HexOption value={hex} onChange={setHex} />
      </div>

      {/* The why: a neutral sticky note taped to the page, with the question on it and room to write. */}
      <section className="mb-8 flex min-h-min flex-[2] flex-col lg:mb-0 lg:col-start-3 lg:row-span-4 lg:row-start-1 lg:min-h-0 lg:justify-center" aria-labelledby={`${id}-why`}>
        <div className="sticky-note relative flex min-h-[8.5rem] flex-1 rotate-[0.8deg] flex-col short:min-h-[7rem] lg:max-h-[min(420px,60vh)]">
          <PencilBox shade={STICKY} paper={PAGE_PAPER} seed={64} radius={2} />
          <span aria-hidden="true" className="absolute -top-2.5 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 -rotate-2 bg-[#e8dfcc]/80 shadow-[0_1px_0_rgb(47_43_39/0.12)]" />
          <h2 id={`${id}-why`} className="relative shrink-0 px-4 pt-5 font-display text-[1.5rem] leading-[1] short:pt-4 short:text-[1.3rem] sm:px-5 sm:pt-6 sm:text-[2rem] lg:text-[min(2.3rem,5vh)]">
            <label htmlFor={`${id}-area`}>{whyQuestion}</label>
          </h2>
          <div className="relative flex min-h-0 flex-1 text-lg sm:text-xl">
            <textarea
              id={`${id}-area`}
              ref={areaRef}
              value={why}
              maxLength={600}
              onChange={(e) => { setWhy(e.target.value); if (error?.field === "why") setError(null); }}
              className="peer relative min-h-0 w-full flex-1 resize-none border-0 bg-transparent px-4 pt-2 pb-3 leading-relaxed text-ink caret-ink outline-none sm:px-5"
            />
            {/* A blinking caret on the empty note (the real one takes over once it's focused). */}
            {why ? null : (
              <span aria-hidden="true" className="note-caret pointer-events-none absolute top-[0.75rem] left-4 h-[1.15em] w-[2px] rounded-full bg-ink peer-focus:hidden sm:left-5" />
            )}
          </div>
        </div>
      </section>

      {/* Turning pages: back on the left edge, forward on the right, like a book. */}
      {/* Turn the page from its corners. */}
      {onBack ? <PageCorner side="back" label="Previous page" onClick={onBack} /> : null}
      <PageCorner side="next" label={nextLabel} onClick={next} />

      <GentleNote open={error !== null} title={error ? REMINDERS[error.field].title : ""} onClose={closeReminder}>
        {error ? REMINDERS[error.field].body : ""}
      </GentleNote>
    </div>
  );
}

const NAME_MAX = 40;

/**
 * A page corner you can turn. With a mouse it lies flat until the pointer is
 * right over the corner, then curls up; touch screens keep a small dog-ear so
 * there's something to tap. A click turns the page from that corner. Sits in the lower-left (back) or lower-right (forward) corner.
 */
function PageCorner({ side, label, onClick }: { side: "back" | "next"; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "page-corner group/corner absolute bottom-0 z-[4] h-12 w-12 outline-none",
        side === "next" ? "right-0" : "left-0",
      )}
      data-side={side}
    >
      <PencilCurl flip={side === "back"} className="page-curl" />
    </button>
  );
}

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

function PalettePage({ headingRef, draft, onBack, onEdit, onStartOver }: {
  headingRef: (el: HTMLHeadingElement | null) => void;
  draft: IdentityDraft;
  onBack: () => void;
  onEdit: () => void;
  onStartOver: () => void;
}) {
  const [opened, setOpened] = useState([false, false]);
  const drawn = draft.drawnHex!, avoid = draft.avoidHex!;
  const dateLabel = paletteDate(draft);

  const identity = useColorIdentity(draft);

  const entries = [
    { kind: "drawn" as const, hex: drawn, name: draft.drawnName, label: "most drawn to", why: draft.drawnWhy },
    { kind: "avoid" as const, hex: avoid, name: draft.avoidName, label: "least drawn to", why: draft.avoidWhy },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-[2.25rem] outline-none short:text-[2rem] sm:text-6xl">your palette.</h1>
        <p className="text-sm text-ink-soft">{dateLabel}</p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center-safe lg:gap-12">
      {/* Like a page of paint samples: small, each one labelled. Click one to read why. */}
      <div className="flex shrink-0 flex-col items-center justify-center-safe gap-3 sm:gap-4 lg:h-full lg:min-h-0">
        <ul className="flex items-start justify-center gap-x-[clamp(0.75rem,3vw,2.5rem)]">
          {entries.map((e, i) => (
            <PaletteEntry
              key={e.label}
              {...e}
              open={opened[i]}
              onToggle={() => setOpened((o) => o.map((v, j) => (j === i ? !v : v)))}
            />
          ))}
        </ul>
      </div>

      <IdentityReading state={identity} hideOnSmall={opened.some(Boolean)} />
      </div>

      <div className="flex shrink-0 justify-end gap-3">
        <Button onClick={onEdit}>Edit answers</Button>
        <Button onClick={onStartOver}>Start over</Button>
      </div>
      <PageCorner side="back" label="Previous page" onClick={onBack} />
    </div>
  );
}

type IdentityState = { status: "loading" } | { status: "ready"; identity: ColorIdentity } | { status: "error" };

/**
 * The color identity for these answers: from the draft if it was already made
 * for exactly these answers, otherwise asked for once from the server.
 */
function useColorIdentity(draft: IdentityDraft): IdentityState {
  const input = {
    drawn: { hex: draft.drawnHex!, name: draft.drawnName, why: draft.drawnWhy },
    avoid: { hex: draft.avoidHex!, name: draft.avoidName, why: draft.avoidWhy },
  };
  const key = identityKey(input);
  const fresh = draft.identity && draft.identityFor === key ? draft.identity : null;
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const body = JSON.stringify(input);

  useEffect(() => {
    if (fresh) return;
    const controller = new AbortController();
    fetch("/api/identity", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((raw) => {
        const identity = validateIdentity(raw, (raw as { source?: string })?.source === "ai" ? "ai" : "local");
        if (identity) updateDraft({ identity, identityFor: key });
        else setFailedFor(key);
      })
      .catch((err) => { if (!controller.signal.aborted) setFailedFor(key); void err; });
    return () => controller.abort();
  }, [fresh, key, body]);

  if (fresh) return { status: "ready", identity: fresh };
  return failedFor === key ? { status: "error" } : { status: "loading" };
}

/** The reading, kept visibly apart from the person's own words. */
function IdentityReading({ state, hideOnSmall }: { state: IdentityState; hideOnSmall?: boolean }) {
  return (
    <section aria-labelledby="identity-title" aria-busy={state.status === "loading"} className={cn("flex min-h-0 flex-col gap-1.5 text-center lg:gap-2.5 lg:text-left [overflow-wrap:anywhere]", hideOnSmall && "max-lg:hidden")}>
      <p className="text-xs tracking-wide text-ink-soft">your color identity</p>
      {state.status === "ready" ? (
        <>
          <h2 id="identity-title" className={cn("text-ink", handwrittenClass(state.identity.title) === "font-display" ? "font-display text-[1.75rem] leading-[1] sm:text-[2.3rem]" : "text-2xl font-semibold")}>
            {state.identity.title}
          </h2>
          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-sm text-ink-soft lg:justify-start" aria-label="Mood words">
            {state.identity.moodWords.map((w) => <li key={w}>{w}</li>)}
          </ul>
          <p className="line-clamp-3 text-[0.95rem] leading-snug text-ink lg:line-clamp-4 lg:text-[min(1.0625rem,2.5vh)] lg:[@media(min-height:820px)]:line-clamp-none">{state.identity.interpretation}</p>
          <p className="hidden text-sm leading-snug text-ink-soft lg:[@media(min-height:820px)]:block">{state.identity.observation}</p>
          {state.identity.question ? <p className="hidden text-sm leading-snug text-ink lg:[@media(min-height:900px)]:block"><span className="text-ink-soft">to think about: </span>{state.identity.question}</p> : null}
          <p className="text-[0.7rem] text-ink-soft/80">
            {state.identity.source === "ai" ? "A gentle reading written by AI from your colors and words. Not a rule." : "A gentle reading of your colors and words. Not a rule."}
          </p>
        </>
      ) : state.status === "loading" ? (
        <h2 id="identity-title" className="font-display text-[2rem] leading-[1] text-ink-soft/70 sm:text-[2.6rem]">mixing...</h2>
      ) : (
        <h2 id="identity-title" className="text-base text-ink-soft">Your color identity couldn&apos;t be made just now. Your palette is still here.</h2>
      )}
    </section>
  );
}

function paletteDate(draft: IdentityDraft) {
  const date = draft.completedAt ? new Date(draft.completedAt) : new Date();
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Save and share sit on the desk under the open book, once the palette page is showing. */
function PaletteActions({ shown, draft }: { shown: boolean; draft: IdentityDraft }) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState("");
  const drawn = draft.drawnHex!, avoid = draft.avoidHex!;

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
    <div
      className="grid w-full max-w-[1140px] shrink-0 transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-in-out)]"
      style={{ gridTemplateRows: shown ? "1fr" : "0fr", opacity: shown ? 1 : 0, transitionDelay: shown ? "500ms" : "0ms" }}
      inert={!shown}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="relative flex flex-col items-center pt-4 pb-1 sm:pt-5">
          <div className="flex items-center gap-4">
            <Button onClick={save}>Save as image</Button>
            <Button onClick={share}>Share link</Button>
          </div>
          <p className={cn("fixed bottom-3 left-1/2 z-[95] -translate-x-1/2 rounded-full bg-paper/95 px-3 py-1 text-xs text-ink-soft shadow-[0_1px_0_rgb(47_43_39/0.12)] transition-opacity", status ? "opacity-100" : "opacity-0")} role="status">{status}</p>
        </div>
      </div>
      {/* The downloadable card, drawn off-screen. */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 w-[1080px]" aria-hidden="true">
        <IdentityCard ref={cardRef} drawnHex={drawn} avoidHex={avoid} drawnName={draft.drawnName} avoidName={draft.avoidName} drawnWhy={draft.drawnWhy} avoidWhy={draft.avoidWhy} dateLabel={paletteDate(draft)} />
      </div>
    </div>
  );
}

const HEART = "M12 20.2 C6.2 15.6 3 12.4 3 8.6 C3 6 5 4 7.5 4 C9.4 4 10.9 5.3 12 7 C13.1 5.3 14.6 4 16.5 4 C19 4 21 6 21 8.6 C21 12.4 17.8 15.6 12 20.2 Z";

/** A small pencil heart: whole for the color you're drawn to, cracked for the one you're not. */
function PencilHeart({ broken }: { broken?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 overflow-visible" aria-hidden="true" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
      <path d={HEART} strokeWidth="1.6" />
      <path d={HEART} strokeWidth="0.7" opacity="0.45" transform="translate(0.6 0.4)" />
      {broken ? <path d="M12 7 L10.4 10.3 L13.2 12.6 L10.9 15.8 L12 20" strokeWidth="1.5" /> : null}
    </svg>
  );
}

function PaletteEntry({ kind, hex, name, label, why, open, onToggle }: {
  kind: "drawn" | "avoid"; hex: Hex; name: string; label: string; why: string; open: boolean; onToggle: () => void;
}) {
  const whyId = useId();
  const title = name || describeColor(hex);
  const size = open ? "min(17vh, 150px, 30vw)" : "min(14vh, 116px, 24vw)";
  return (
    <li className="flex w-[min(42vw,14rem)] flex-col items-center text-center">
      <PencilHeart broken={kind === "avoid"} />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={whyId}
        className="group mt-2 flex flex-col items-center gap-1.5 rounded-xl px-2 pb-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <span
          className="block transition-[width] duration-500 ease-[var(--ease-out)]"
          style={{ width: size }}
        >
          <PaintSwatch hex={hex} shape="dab" decorative className="h-auto w-full transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.04] group-active:scale-[0.98]" />
        </span>
        <span className={cn("line-clamp-2 max-w-full [overflow-wrap:anywhere] [@media(max-height:700px)]:line-clamp-1", handwrittenClass(title) === "font-display" ? "font-display text-[1.75rem] leading-[1] sm:text-[2.1rem]" : "text-xl font-semibold leading-tight")}>
          {title}
        </span>
        <span className="sr-only">, {label}, {hex.toUpperCase()}{open ? ", hide why" : ", show why"}</span>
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
          <p className="mt-2 max-h-[calc(3lh)] overflow-y-auto text-base leading-snug text-ink [overflow-wrap:anywhere] sm:text-lg [@media(max-height:700px)]:max-h-[calc(2lh)]">{why}</p>
        </div>
      </div>
    </li>
  );
}
