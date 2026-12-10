# hue are you?

*More than a favorite color.* A social, creative color-discovery web app. Product spec: [`docs/PRD.md`](docs/PRD.md).

**Status:** Phase 0 (setup) done. Phase 1 (frontend prototype with mock data) awaiting approval.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install        # download dependencies into node_modules/
npm run dev        # start the dev server at http://localhost:3000
```

Other commands:

```bash
npm run lint       # check code style and common mistakes
npm run build      # production build (also type-checks)
```

## Environment variables

Copy `.env.example` to `.env.local`. Nothing is needed until Phase 2 (Supabase) and Phase 3 (AI). `.env.local` is git-ignored, so secrets never get committed.

## Where things live

```
docs/                PRD and visual references (moodboard)
public/fonts/        founder fonts (AyeshaBold = display face)
public/illustrations/, textures/, icons/, images/   founder artwork goes here
src/app/             pages (Next.js App Router: each folder is a URL)
src/components/      shared UI: ui/, layout/, color/, navigation/
src/features/        feature logic: color-identity/, group-palettes/, authentication/
src/lib/             supabase/, ai/, utils/
src/mocks/           mock data for the Phase 1 prototype
src/types/           shared TypeScript types
.claude/skills/      design skills for Claude (see its README)
```

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4. Later: Supabase, OpenAI API, Vercel.
