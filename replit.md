# Fitrah Realign

A private, calm reflection web app for Muslim women in Ramadan built around the 4R method (Recognise, Release, Realign, Rise) and the Heart Garden, with all personal reflections stored strictly on the user's device.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (server-side Quran Foundation Content API proxy)
- `pnpm --filter @workspace/fitrah-realign run dev` — run the Fitrah Realign web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React, Vite, Tailwind CSS, Framer Motion, Wouter (`artifacts/fitrah-realign`)
- API: Express 5 (`artifacts/api-server`) — strictly for server-side Quran Foundation Content API calls (never stores or receives personal reflection data)
- Validation & Codegen: OpenAPI 3.1 + Orval (`lib/api-spec`, `lib/api-zod`, `lib/api-client-react`)

## Where things live

- `artifacts/fitrah-realign/src/data/content.ts` — Layer 1: Static authored content for all 9 reflection options (feelings, thoughts, gentle question, realign prompt, shifts, expandable practical ideas, care notes, `published` flag)
- `artifacts/api-server/src/data/quranConfig.ts` & `artifacts/api-server/src/lib/quranFoundationClient.ts` — Layer 2: Server-side Quran Foundation Content API configuration and OAuth token-cached client (inactive / `pending_confirmation` until Rizwi confirms references & credentials)
- `artifacts/fitrah-realign/src/lib/journeyStore.ts` — Layer 3: On-device `localStorage` journey persistence, 4R state transitions, return-visit "What felt different?" selector, and `Delete my data` wipe
- `artifacts/fitrah-realign/src/data/safetyConfig.ts` — Config-driven heavy-message trigger feelings array, footer text, and external Calendly discovery call link
- `artifacts/fitrah-realign/src/pages/` — Reusable screens (`Home.tsx`, `Recognise.tsx`, `Release.tsx`, `Realign.tsx`, `Rise.tsx`, `PlantDetail.tsx`)
- `artifacts/fitrah-realign/src/components/` — Shared layout (`Shell.tsx`), procedural 3-stage SVG plants (`Plant.tsx`), and 4R step helpers (`Journey.tsx`)

## Architecture decisions

- **Strict 3-layer separation:** Authored content, Quran API data/fallbacks, and on-device personal journeys live in separate layers with stable `option_id` and `journey_id` keys.
- **Privacy first:** No user accounts, no analytics on reflections, no personal data sent to the backend or external URLs (including Calendly). `Delete my data` clears all local storage.
- **Server-side Quran API proxy only:** Credentials never reach the browser. Uses production Quran Foundation Content API (`apis.quran.foundation/content/api/v4`, never `api.quran.com`), caches OAuth tokens with renewal before 3600s, retries once on 401, stops on 403, strips HTML from translations, and falls back to saved copy if unavailable.
- **Non-negotiable product boundaries:** No streaks, counts, totals, scores, rankings, or notifications; plants and geometric patterns only (no people, animals, or emojis); no invented Islamic content, Quran references, or hadith.

## User preferences

- Home opens with a warm welcome ("Welcome back. How is your heart today?" for returning visitors, "Your Ramadan isn't behind. Find what's yours today.", "A space to put the to-do list down and pick your heart up."), one clear "Let's begin" button, and the illustrated Heart Garden leading into the 2-column garden of attractive option cards.
- Realign displays a calm neutral placeholder panel until Quran references and production credentials are confirmed.
