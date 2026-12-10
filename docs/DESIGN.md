# Design direction: inside an artist's sketchbook

Set by the founder on 2026-12-10 after the first iteration.

- **World:** the visitor is turning the pages of a sketchbook. There's cartridge paper with grain and soft light falloff, a spiral binding down the left edge, pencil-grey notes, and handwritten headings in AyeshaBold.
- **Paint:** every color a person chooses is drawn as gouache (`PaintSwatch`). Each swatch has a ragged edge, pigment pooling at the rim, brush streaks and paper grain. It's pure SVG with a seeded outline, so each color gets its own hand-made shape.
- **Restraint:** paper and ink are the only interface colors. The paint is the only color on the page. The HEX value and a plain color name always sit next to the paint.
- **Motion:** there's one moment, paint "settling" onto the page (`.paint-settle`: a slight scale, blur and fade-in with a strong ease-out). Direct manipulation, like sliders and palette dabs, updates instantly. Reduced motion is respected.
- **Flow:** a centered landing page leads to most-drawn color, why, least-drawn color, why, and then the identity card. The card is a single SVG, so what's on screen and the downloaded PNG are the same picture. Shared links carry only the two colors, never the person's words.

Temporary pieces: the paper grain (replace it with a scanned texture via `src/lib/assets.ts`) and the body font (Geist).
