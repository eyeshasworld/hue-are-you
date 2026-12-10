import { paperTexture } from "@/lib/assets";

/*
  Placeholder grain until a scanned paper texture is supplied: fine noise,
  multiplied over the paper color. Set `paperTexture` in src/lib/assets.ts to
  a real scan in public/textures and it replaces this automatically.
*/
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.3 0 0 0 0 0.24 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Paper grain and the sketchbook's spiral binding, behind every page. */
export function PaperTexture() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: paperTexture ? `url(${paperTexture})` : GRAIN,
          backgroundSize: paperTexture ? "600px" : "240px",
        }}
      />
      {/* Light falls off toward the page edges. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(120_100_70/0.10))]" />
      {/* Binding: punched holes down the left edge, with a shadowed gutter. */}
      <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[rgb(120_100_70/0.12)] to-transparent sm:w-14" />
      <div
        className="absolute inset-y-0 left-3 w-3 sm:left-5 sm:w-4"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgb(70 60 48 / 0.38) 0 34%, rgb(70 60 48 / 0.1) 36% 46%, transparent 50%)",
          backgroundSize: "100% 32px",
        }}
      />
    </div>
  );
}
