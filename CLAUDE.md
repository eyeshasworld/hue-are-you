@AGENTS.md

# hue are you? — working rules

- **Source of truth:** `docs/PRD.md`. If a design skill conflicts with the PRD, the PRD wins.
- **Phase gates:** Work one phase at a time (see PRD §15). Do not start a new phase until the founder has reviewed the current one.
- **How to work (PRD §17):** Before a major feature, explain the plan, the files touched and the key decisions. Then build, run `npm run lint` and `npm run build`, and explain how to test.
- **Visual identity:** The interface stays neutral so users' chosen colors are the focus. Never replace founder-supplied artwork with stock images or generated illustrations. Do not invent a permanent logo. Put art in `public/illustrations/*`, `public/textures`, `public/icons`; reference it via shared components, not hardcoded per page.
- **Fonts:** `public/fonts/AyeshaBold-Regular.otf` is used for all text (`font-display` for titles, `--font-body-ayesha` scaled up for running text). Shantell Sans is only the per-character fallback (digits, hyphens, accents) and the face for HEX codes (`.font-hex`).
- **Moodboard:** `docs/references/moodboard-2026-12-10.png` — soft, earthy, hand-labelled swatches; paper textures; hand-drawn line illustrations.
- **Secrets:** AI and service-role keys are server-only. Never use `NEXT_PUBLIC_` for them.
- **Accessibility:** Always show HEX values next to swatches; never rely on color alone.

## Design skills

Third-party skills live in `.claude/skills` (sources in `.claude/skills/README.md`). Useful ones for this project:
`frontend-design`, `impeccable`, `design-taste-frontend`, `ui-ux-pro-max`, `no-ai-design-slop`, `emil-design-eng`, the `gsap-*` skills.
The `threejs-*` skills are installed but 3D is out of scope for the MVP.
The taste skill favors stock photography; do not use its photo assets here.
