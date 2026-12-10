import { paperTexture } from "@/lib/assets";

/**
 * Fixed layer that lays the paper texture over the page background.
 * Until a scanned texture is supplied, the page is plain paper color.
 */
export function PaperTexture() {
  if (!paperTexture) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 opacity-60 mix-blend-multiply"
      style={{ backgroundImage: `url(${paperTexture})`, backgroundSize: "600px" }}
    />
  );
}
