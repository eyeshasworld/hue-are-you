# Design direction: inside an artist's sketchbook

Set by the founder on 2026-12-10 after the first iteration.

- **World:** a drawing of a top-bound, spiral sketchbook, done in colored pencil on drawing paper. The cover is brown pencil with a paper label. Pages, the spiral, the shadow and the buttons all have freehand graphite outlines (`src/components/sketch`). Titles are in AyeshaBold, and body and UI text are in Shantell Sans, a hand-lettered face with "informal" and "bounce" axes.
- **Paint:** every color a person chooses is drawn as gouache (`PaintSwatch`). Each swatch has a ragged edge, pigment pooling at the rim, brush streaks and paper grain. It's pure SVG with a seeded outline, so each color gets its own hand-made shape.
- **Restraint:** paper and ink are the only interface colors. The paint is the only color on the page. The HEX value and a plain color name always sit next to the paint.
- **Motion:** the book has one motion language. Every leaf (the cover and each page) hinges at the spiral and flips up and over it (`.leaf`, rotateX around the top edge, 850ms with a strong ease-in-out). On opening, the cover flips up and the camera moves down onto the first page as the book grows to fill the screen. Direct manipulation, like sliders and the paint ring, updates instantly. Reduced motion turns the flips into instant page changes.
- **Picking a color:** a soft paint ring (`ColorRing`) of 24 muted, named paints in hue order, with the person's own paint pooled in the middle. The founder's reference for the feel was a muted segmented color wheel with named swatches. Hue, shade and softness sliders mix from there, and a HEX field takes exact values.
- **Naming and writing:** each color gets its own name from the person, written in AyeshaBold when the font can draw it. The why is a journal entry: just the question, then free writing on the page, with no prompts, no ruled lines and no counter.
- **Cursor:** a tiny drawn paintbrush (`public/icons/paintbrush-cursor.svg`, hotspot at the bristle tip). Text fields keep the I-beam.
- **Fit:** every page fits the screen with no scrolling, from a 375×667 phone up to a 1280×600 laptop window. The ring and the writing space share whatever height is left, and short phones get a tighter layout (`short:` variant).
- **Flow:** the landing page is the closed book, with just the title and a soft "click to open" (the whole cover opens it). Page 1 has the most-drawn color and why, together. Page 2 has the least-drawn color and why. Page 3 is "your palette", with the names, with save-as-image and share. The downloadable card is a single SVG. Shared links carry only the two colors, never the person's words.

Temporary pieces: the paper grain and pencil textures are generated in code, so they can be swapped for scans of real drawings later.
