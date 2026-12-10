# hue are you? — Product Requirements Document

**Tagline:** More than a favorite color.
**Type:** Social, creative, color-discovery web application
**Stack:** Next.js, React, TypeScript, Tailwind CSS, Supabase, OpenAI API, Vercel
**Status:** Initial product specification (supplied by the founder, 2026-12-10)

## 1. Product overview

### 1.1 The idea
Hue Are You? is a social and creative platform built around people's personal relationships with color. Color is subjective: two people can look at the same shade and feel completely different things. The platform invites users to explore these differences.

Users select:
- One color they are currently **most drawn to**.
- One color they are currently **least drawn to**.
- A written explanation of why they feel that way about each.

They can bring their choices together with friends to create collaborative palettes, explore shared feelings, discover differences, and use their combined colors as creative inspiration. It should feel like an intersection of an art journal, a social experiment and a creative playground.

### 1.2 Vision
A place where people understand themselves and connect with others through the personal experience of color. The goal is not beautiful palettes alone; it is the stories, emotions, memories and perspectives behind them.

### 1.3 Philosophy
1. Color is personal. There are no right or wrong preferences.
2. The reasoning matters as much as the color.
3. Connection over comparison.
4. Encourage creativity, don't restrict it.
5. Relationships with color change over time.
6. Playful, thoughtful, visually expressive.

## 2. Audience
Creative, socially curious people who enjoy art, design, fashion, interiors, aesthetics; sharing about themselves; discovering how others think; creative and collaborative projects; moodboards.
User types: **The Creative Explorer**, **The Social Connector**, **The Reflective Collector**.

## 3. Pillars
- **DISCOVER** — explore your personal relationship with color.
- **CONNECT** — combine your colors with friends.
- **CREATE** — use your colors for creative activities.
- **COLLECT** — build a personal history of colors, feelings and work.

## 4. MVP
Two core experiences: **Personal Color Identity** and **Collaborative Group Palettes**.

### Feature 01: Personal Color Identity
- Q1: What color are you most drawn to right now? Interactive picker: select visually, adjust shade, preview, confirm. Stored as HEX.
- Q2: What color are you least drawn to right now? Same process.
- Q3: Tell us why, for both. Free writing, with gentle prompts: "It reminds me of…", "It makes me feel…", "I associate it with…", "I find it too…", "It feels like…", "I don't know why, I just do."

**Identity page** shows both colors, both HEX values, the explanations, an AI interpretation and a few mood words.
Example tone: "You're drawn to colors that feel grounded and understated, while brighter, more energetic shades seem less appealing to you right now…" (illustrative, not a fixed classification).

**AI should:** consider colors and explanations; find themes in the user's own words; offer a thoughtful interpretation; give mood words; suggest an optional reflection question.
**AI must not:** claim to scientifically determine personality; diagnose; present interpretations as facts; invent experiences. User responses always stay separate from AI content.

**Sharing:** a shareable identity card with both colors, the product name, an optional short interpretation, and a link or downloadable image.

### Feature 02: Collaborative Group Palettes
- Create a group, name it, generate an invite link, share it, see who joined and completed their identity. Users can be in multiple groups. Groups private by default.
- **Attraction Palette:** every member's most-drawn-to color. **Avoidance Palette:** every member's least-drawn-to color. Each color attributable to its member; original HEX preserved, never blended.
- **Group insights (AI):** collective draws, recurring themes, commonly avoided families, similar explanations, differing perspectives, one person's favorite being another's least favorite, interesting contrasts. A conversation starter, not a personality test.
- **Group dashboard:** name, members, member identity cards, both palettes, group interpretation, observations and contrasts, access to future activities.
- Users can explore individual colors and see who chose each, encouraging discussion.

## 5. Future features (not in MVP)
- **03 Personal Color Story:** a journal of entries (color, HEX, date, explanation, optional mood, optional photo) as a timeline. **Color Wrapped** yearly recap.
- **04 Color Discovery Community:** opt-in; Color Families, Color Twins, Opposite Palettes, Explore All. Similarity is a playful discovery tool, not a compatibility score. Privacy controls.
- **05 Creative Playground:** Color Walk, Dress the Palette, Design a Space, Find Your Colors, Moodboard Creator, Collaborative Painting. Start simple (moodboards).
- **06 Digital Museum:** community gallery browsable by color family, mood, theme, category; with reporting and moderation.

## 6. User journeys
**A. Personal identity:** homepage → learn concept → start → pick attraction color → explain → pick avoidance color → explain → submit → identity → AI interpretation → save/share → invite friends.
**B. Group palette:** create group → name → invite link → friends join → members complete identities → palette available → explore attraction → explore avoidance → group interpretation → explore individual answers → share.
**C. Returning user:** log in → see identity → groups → explore palettes → update current colors → (later) history. History is preserved on update.

## 7. Navigation and pages
Nav: Home · My Colors · My Groups · Discover · The Museum (last two marked upcoming or omitted in MVP).
MVP pages: Homepage; Color Identity Exercise; Personal Color Identity; Groups Dashboard; Create Group; Join Group; Group Dashboard; Authentication (sign up, log in, log out).

## 8. Design and brand
Personality: playful, nostalgic, reflective, artistic, curious, warm. An art journal meets a social experiment.
Neutral interface so users' colors are the focus: warm off-white backgrounds, subtle paper/canvas textures, expressive typography, generous whitespace, thin borders, simple layouts, hand-drawn illustrations, small playful animations, large expressive swatches.

**Founder-supplied assets** (fonts, SVG illustrations, scanned drawings, textures, references):
- Do not replace with generic stock illustrations.
- Do not generate a permanent identity or logo without references or direction.
- Build reusable components that accommodate custom artwork; use local font files; keep art in dedicated folders; use neutral placeholders until final art exists; don't hardcode decorative art into individual pages.

Asset structure: `public/{fonts, illustrations/{landing,onboarding,color-picker,groups,museum}, textures, icons, images}`.

Design system components: buttons, inputs, text areas, color swatches, color picker, cards, navigation, modals, profile identity cards, palette displays, loading states, empty states.

## 9. Technology
Next.js + TypeScript + Tailwind CSS; Supabase (Postgres, Auth, Storage, RLS); OpenAI API (server-side only); Vercel; GitHub; Cursor. Explain any proposed stack change before implementing it.

## 10. Database (Supabase Postgres)
- **profiles:** id (UUID, auth user), username, display_name, avatar_url, bio, is_public, created_at, updated_at.
- **color_entries:** id, user_id, color_hex, color_type (attraction|avoidance), explanation, created_at, is_current. Many historical entries; one current per type.
- **groups:** id, name, created_by, invite_code, is_private, created_at, updated_at.
- **group_members:** id, group_id, user_id, role, joined_at.
- **group_invitations:** id, group_id, invite_code, created_by, expires_at, created_at.
- **group_palettes:** id, group_id, palette_type, palette_data (JSONB), ai_interpretation, created_at. Snapshot preserves colors and explanations at generation time.
- **creative_submissions**, **moderation_reports:** reserved for future.

Requirements: UUID PKs, FKs, useful indexes, timestamps, RLS, private data inaccessible to unauthorized users, never expose service-role keys, preserve history. Build only MVP tables first.

## 11. AI
AI enhances; it is not the product. Original colors and explanations are primary.
- **Personal input:** attraction HEX + explanation, avoidance HEX + explanation. **Output:** short interpretation, 3–5 mood words, one observation, one optional reflection question.
- **Group input:** members' colors, explanations, group-level patterns. **Output:** overall mood, common themes, interesting differences, notable contrasts, a conversation starter.
- Structured JSON; validate before display; handle errors gracefully; don't regenerate on every load; store results; allow regeneration when sources change; minimize personal data sent.

## 12. Privacy and security
Private profiles and groups by default; group content only for members; opt-in public sharing; users can delete content and accounts; protect keys; RLS everywhere; validate input; invite URLs must not expose private info.

## 13. Accessibility and responsiveness
Desktop, tablet, mobile. Keyboard-accessible controls, clear focus states, accessible color picker, sufficient contrast, never rely on color alone, HEX alongside swatches, labelled inputs.

## 14. Success metrics
Primary: **% of users who create a group palette with at least one other person.** Also: completed identities, % inviting friends, avg members per group, % groups generating a palette, returning users, shared identity cards.

## 15. Roadmap
- **Phase 0 — Setup:** Next.js, TypeScript, Tailwind, GitHub repo, Supabase project, env vars, structure.
- **Phase 1 — Frontend prototype (mock data):** homepage, identity exercise, picker, identity page, groups dashboard, create group, join group, group palette dashboard. No real DB or AI.
- **Phase 2 — Backend:** Supabase, auth, tables, save identities, groups, invitations, membership, palettes from stored data, RLS.
- **Phase 3 — AI:** OpenAI, personal + group interpretations, validation, storage.
- **Phase 4 — Polish and deploy:** founder assets, responsive refinement, journey tests, permission tests, bug fixes, Vercel.
- **Phase 5 — Future:** Color Story, Wrapped, Community, Playground, Museum.

## 16. MVP done when
1. Sign up and log in. 2. Pick attraction and avoidance colors. 3. Write explanations. 4. Save and view identity. 5. Create a group. 6. Invite via link. 7. Friends join. 8. Colors land in the right palettes. 9. Members see who picked each color. 10. Group views combined palette. 11. AI personal and group interpretations. 12. Private data protected. 13. Works on desktop and mobile. 14. Deployed online.

## 17. Instructions for the AI assistant
Treat this PRD as the source of truth. The founder has a CS background but is new to AI-assisted development: explain important decisions, avoid unnecessary complexity.
- App Router, TypeScript throughout, modular reusable components, organized by feature, clear naming, minimal dependencies, no duplication, maintainable over clever, mock data until backend exists, never silently change stack or architecture, explain consequential commands first.
- Structure: `src/{app,components/{ui,layout,color,navigation},features/{color-identity,group-palettes,authentication},lib/{supabase,ai,utils},types,styles}` and `public/{fonts,illustrations,textures,icons}`.
- Visuals: restrained neutral foundation, flexible layouts, temporary placeholders, no invented logo, no unrelated design system, easy asset replacement.
- **How to work:** small reviewable milestones. Before a major feature: (1) explain the plan, (2) list files, (3) explain decisions, (4) implement, (5) run checks, (6) explain changes and how to test. Ask when a product decision is missing. Don't move to the next phase until the current one is reviewed.
- Build the product described here, not a generic palette generator.
