import { CARD_FONT, CARD_FONT_URL, CARD_SIZE } from "./IdentityCard";

async function fontAsDataUrl(): Promise<string> {
  const buffer = await fetch(CARD_FONT_URL).then((r) => r.arrayBuffer());
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:font/otf;base64,${btoa(binary)}`;
}

/**
 * Turn the on-screen card into a PNG and download it. The font is embedded
 * into the SVG first, because an SVG drawn as an image can't load files.
 */
export async function downloadCard(svg: SVGSVGElement, filename = "hue-are-you.png"): Promise<void> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(CARD_SIZE.width));
  clone.setAttribute("height", String(CARD_SIZE.height));
  const style = clone.querySelector("style[data-card-font]");
  if (style) {
    style.textContent = `@font-face { font-family: '${CARD_FONT}'; src: url('${await fontAsDataUrl()}') format('opentype'); }`;
  }

  const markup = new XMLSerializer().serializeToString(clone);
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = CARD_SIZE.width;
  canvas.height = CARD_SIZE.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.drawImage(image, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Couldn't create the image.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** A short, shareable path that carries only the two colors, never the person's words. */
export function sharePath(drawnHex: string, avoidHex: string): string {
  return `/card/${drawnHex.slice(1)}-${avoidHex.slice(1)}`;
}
