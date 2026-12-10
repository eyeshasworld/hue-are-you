# Design direction: inside an artist's sketchbook

Set by the founder on 2026-12-10 after the first iteration.

- **World:** a top-bound, spiral sketchbook lying on a desk. It has a kraft cover with a paper label, cartridge paper with grain, pencil-grey notes, and handwritten headings in AyeshaBold.
- **Paint:** every color a person chooses is drawn as gouache (`PaintSwatch`). Each swatch has a ragged edge, pigment pooling at the rim, brush streaks and paper grain. It's pure SVG with a seeded outline, so each color gets its own hand-made shape.
- **Restraint:** paper and ink are the only interface colors. The paint is the only color on the page. The HEX value and a plain color name always sit next to the paint.
- **Motion:** the book has one motion language. Every leaf (the cover and each page) hinges at the spiral and flips up and over it (`.leaf`, rotateX around the top edge, 850ms with a strong ease-in-out). On opening, the cover flips up and the camera moves down onto the first page as the book grows to fill the screen. Direct manipulation, like sliders and palette dabs, updates instantly. Reduced motion turns the flips into instant page changes.
- **Flow:** the landing page is the closed book. Page 1 has the most-drawn color and why, together. Page 2 has the least-drawn color and why. Page 3 is "your palette", with save-as-image and share. The downloadable card is a single SVG. Shared links carry only the two colors, never the person's words.

Temporary pieces: the paper grain (replace it with a scanned texture via `src/lib/assets.ts`) and the body font (Geist).
