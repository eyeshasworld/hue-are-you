/**
 * The founder's display font (AyeshaBold) covers A–Z, a–z and basic
 * punctuation only: no digits, hyphens, accents or other scripts.
 * User-written text can contain anything, so check before setting it in
 * the display face and fall back to the body face when it won't render.
 */
const DISPLAY_SUPPORTED = /^[A-Za-z\s!"',.:;?‘’‚“”„]*$/;

export function fitsDisplayFont(text: string): boolean {
  return DISPLAY_SUPPORTED.test(text);
}

/** Tailwind class for text that should look handwritten when the font allows. */
export function handwrittenClass(text: string): string {
  return fitsDisplayFont(text) ? "font-display" : "font-sans italic";
}
