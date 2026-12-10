/** Shared pieces of the drawn sketchbook look. */

/** Colored-pencil browns for the cover board (the founder's pick). */
export const COVER = { light: "#b98656", dark: "#6f4724" };
/** The page paper. */
export const PAGE_PAPER = "#fbf8f1";
/** A neutral, slightly warm sticky note. */
export const STICKY = { light: "#efe7d4", dark: "#ddd0b2" };

const HEART = "M12 20.2 C6.2 15.6 3 12.4 3 8.6 C3 6 5 4 7.5 4 C9.4 4 10.9 5.3 12 7 C13.1 5.3 14.6 4 16.5 4 C19 4 21 6 21 8.6 C21 12.4 17.8 15.6 12 20.2 Z";

/** A small pencil heart: whole for a color someone's drawn to, cracked for one they're not. */
export function PencilHeart({ broken, className = "h-6 w-6" }: { broken?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0 overflow-visible`} aria-hidden="true" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
      <path d={HEART} strokeWidth="1.6" />
      <path d={HEART} strokeWidth="0.7" opacity="0.45" transform="translate(0.6 0.4)" />
      {broken ? <path d="M12 7 L10.4 10.3 L13.2 12.6 L10.9 15.8 L12 20" strokeWidth="1.5" /> : null}
    </svg>
  );
}
