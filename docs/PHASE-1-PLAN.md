# hue are you? — Phase 0 recap and Phase 1 plan

## Phase 0: what's set up

- **Next.js 16 app** (App Router) with **TypeScript** and **Tailwind CSS 4**, created with the official `create-next-app` tool. `npm run lint` and `npm run build` both pass.
- **Folders** follow PRD §8 and §17: `src/app`, `src/components/{ui,layout,color,navigation}`, `src/features/{color-identity,group-palettes,authentication}`, `src/lib/{supabase,ai,utils}`, `src/types`, `src/mocks`, and `public/{fonts,illustrations/*,textures,icons,images}`.
- **Your font**: `public/fonts/AyeshaBold-Regular.otf` is loaded with Next's `localFont` and available as the Tailwind class `font-display`. The body text uses Geist as a temporary stand-in.
- **Placeholder tokens** in `src/app/globals.css`: warm paper `#f6f1e7`, deeper paper `#ece4d4`, ink `#2b2723`, soft ink `#6b625a`, line `#d8cfbf`. They're deliberately quiet so people's chosen colors stay the loudest thing on screen. Each is one line to change.
- **Docs**: `docs/PRD.md` (your PRD, the source of truth), `docs/references/moodboard-2026-12-10.png`, and `CLAUDE.md` with the working rules any AI assistant (Claude Code or Cursor) should follow.
- **`.env.example`** lists the four variables Phases 2–3 need. Real values go in `.env.local`, which git ignores.
- **Design skills** in `.claude/skills` (47 skills from 8 of the 9 sources in your guide; see `.claude/skills/README.md`).
- **Not done yet**: the Supabase project. You create it at supabase.com when we reach Phase 2; I'll walk you through it then.

## Phase 1: what I'll build

A clickable prototype of the whole MVP on mock data. No database, no AI calls, no real login. Every screen is real; only the data behind it is fake.

### Pages (each folder in `src/app` becomes a URL)

| URL | Page | Notes |
|---|---|---|
| `/` | Homepage | Concept, a sample pair of colors with their "why", start button, invite-friends prompt |
| `/colors/new` | Color identity exercise | 5 steps: pick drawn-to color, say why, pick least-drawn-to, say why, review |
| `/colors` | My Colors (personal identity) | Both swatches + HEX, your words, then a clearly labelled AI section (mock), mood words, reflection question, share card |
| `/groups` | My Groups | Your groups, member progress, create button, empty state |
| `/groups/new` | Create group | Name it, get an invite link, copy it |
| `/join/[code]` | Join group | Invite landing: group name, who's in, join button. Shows no private content |
| `/groups/[id]` | Group dashboard | Members, Attraction and Avoidance palettes, tap a color to see who chose it and why, group insights (mock), contrasts |
| `/login`, `/signup` | Auth | Forms only; "signing in" just picks a mock user |
| `/discover`, `/museum` | Coming soon | Small placeholder pages, marked "soon" in the nav |

### Reusable components

- **ui/**: Button, TextField, TextArea, Card, Modal (native `<dialog>`), LoadingState, EmptyState, Chip
- **layout/**: SiteHeader, SiteFooter, PageShell, `PaperTexture` (one place for the background texture), `ArtSlot` (shows your SVG from `public/illustrations/...` when it exists, otherwise a neutral dashed placeholder labelled with the file it expects)
- **navigation/**: MainNav (desktop), MobileNav
- **color/**: ColorSwatch (HEX always visible), ColorPicker, HexInput, PaletteStrip, PaletteExplorer (who chose what), IdentityCard (the shareable card), MoodWords, AiNote (visually separate from user writing, always labelled as an interpretation)
- **features/color-identity/**: ExerciseFlow, PromptChips ("It reminds me of…"), draft state
- **features/group-palettes/**: GroupCard, MemberList, InviteLink, GroupInsights, ContrastCallouts
- **features/authentication/**: AuthForm
- **lib/utils/color.ts**: HEX validation, HEX↔HSL conversion, readable text color on any swatch, rough color-family naming

### How the mock data works

- `src/mocks/` holds fake profiles, color entries, groups, members, palettes and AI responses. They use the exact shapes of the PRD's database tables (§10) and AI outputs (§11), written as TypeScript types in `src/types/`.
- Pages never read mocks directly. They call small functions such as `getMyIdentity()` or `getGroup(id)` in each feature folder. In Phase 2 we rewrite only those functions to talk to Supabase, and the pages stay unchanged.
- Your own answers from the exercise are saved in the browser's `localStorage`, so you can finish the exercise, see your identity page, and see your colors appear in a mock group. Refreshing keeps them; nothing leaves your machine.

### Key technical decisions

1. **Color picker: built ourselves, no library.** Three native sliders (hue, shade, softness) plus a big live preview and a HEX field. Native sliders come with keyboard and screen-reader support for free, and we can style them to match the hand-made look. A drag-anywhere colour pad can sit on top for mouse and touch users.
2. **No new dependencies in Phase 1.** Animation is plain CSS transitions, respecting "reduce motion". The GSAP skills are installed for later, but GSAP itself isn't added unless a moment really needs it.
3. **Server vs client components.** Pages render on the server by default; only interactive parts (picker, exercise, copy-link, palette explorer) are client components. That's the Next.js default and keeps things fast.
4. **Palettes keep every original HEX.** No blending or deduplication; two people picking the same color show as two swatches.
5. **AI content is always marked.** A distinct "an interpretation, not a fact" block that never mixes with what the user wrote.

### Milestones (each one a small pull request you review)

1. **Foundation**: tokens, PaperTexture, ArtSlot, header/nav/footer, Button/fields/Card, homepage
2. **Picker and exercise**: ColorPicker and the 5-step flow
3. **Personal identity**: My Colors page, mock interpretation, shareable card with copy-link
4. **Groups**: My Groups, create, join via link
5. **Group dashboard**: both palettes, who-chose-what explorer, insights and contrasts
6. **Finish**: auth screens, loading/empty states, Discover/Museum placeholders, mobile and keyboard pass

### Questions for you

1. **Repository**: my session isn't allowed to create GitHub repos. Could you create an empty private repo named `hue-are-you` at github.com/new (no README)? I'll push everything as soon as it exists.
2. **Join flow**: should a friend need an account to join a group? I'll assume yes (sign up, then land in the group), since their answers must be saved.
3. **When palettes appear**: I'll show them as soon as two members have finished, and update as more join. Or would you rather the group creator presses "reveal"?
4. **Discover and The Museum**: shown in the nav as "soon" (my default), or hidden until built?
5. **Identity card download**: Phase 1 gives a preview and a copy-link button. A downloadable image needs one small library; I'd add it in Phase 4. OK?
6. **More assets**: is there a body font, plus any illustrations or paper textures, you'd like in the prototype? Until then I'll use neutral placeholders that show exactly where each file goes.
