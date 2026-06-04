# Next.js Migration Design

**Date:** 2026-06-04  
**Status:** Approved

## Overview

Migrate the BE Skill Tree app from a static HTML + vanilla JS single-page app to a Next.js 15 App Router project with TypeScript. Each skill gets its own statically-generated route (`/skill/[id]`), enabling direct linking and browser back/forward navigation. The UI, CSS, and data content are preserved unchanged.

---

## 1. Architecture & Project Structure

```
be-skills/
├── app/
│   ├── layout.tsx              # Root layout — fonts, metadata, AuthProvider, body
│   ├── page.tsx                # Redirects to /skill/<first-skill-id>
│   ├── skill/
│   │   ├── layout.tsx          # Persistent shell: Sidebar + TopBar + MobileBottomNav
│   │   └── [id]/
│   │       └── page.tsx        # SSG skill page — generateStaticParams over all skill IDs
│   └── globals.css             # Current css/styles.css (unchanged)
├── components/
│   ├── Sidebar.tsx
│   ├── TopBar.tsx
│   ├── SkillView.tsx
│   ├── MobileBottomNav.tsx
│   ├── AuthModal.tsx
│   ├── FlashcardMode.tsx
│   ├── GlobalQuizMode.tsx
│   └── LevelCheckMode.tsx
├── lib/
│   ├── types.ts                # Skill, Category, Example, BestPractice interfaces
│   ├── data.ts                 # Aggregates all 4 data files into CATS + ALL_SKILLS
│   └── supabase.ts             # @supabase/ssr browser client factory
├── data/
│   ├── data.ts                 # Converted from data.js (ES module export)
│   ├── data2.ts
│   ├── data3.ts
│   ├── data4.ts
│   └── interviews.ts
├── .env.local                  # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
├── .env.example
├── next.config.ts
├── tsconfig.json
└── package.json
```

**Routing decisions:**
- `/skill/[id]` pages are fully statically generated at build time via `generateStaticParams` — no server needed at runtime.
- `app/skill/layout.tsx` holds Sidebar and TopBar so they persist across skill navigations without remounting.
- `activeLevel` filter and quiz mode state live in the skill layout — they reset on page refresh, same behaviour as today.
- Auth state is a React context (`AuthProvider`) provided in `app/layout.tsx`.

---

## 2. Data Migration

**Types (`lib/types.ts`):**
```ts
export interface Example { title: string; lang: string; code: string; note?: string }
export interface BestPractice { type: 'do' | 'dont' | 'warn'; text: string }
export interface Skill {
  id: string; name: string; desc: string; insight?: string
  levels: string[]
  junior?: string[]; middle?: string[]; senior?: string[]
  bestPractices?: BestPractice[]
  examples?: Example[]
}
export interface Category { id: string; icon: string; title: string; skills: Skill[] }
```

Each data file converts from `CATS.push(...)` with a global variable to a named ES module export:
```ts
// data/data.ts
import type { Category } from '../lib/types'
export const CAT_1: Category[] = [{ id: 'api', ... }, ...]
```

`lib/data.ts` aggregates all parts:
```ts
export const CATS: Category[] = [...CAT_1, ...CAT_2, ...CAT_3, ...CAT_4]
export const ALL_SKILLS = CATS.flatMap(cat =>
  cat.skills.map(s => ({ ...s, catId: cat.id, catTitle: cat.title, catIcon: cat.icon }))
)
```

HTML-in-strings inside the data (e.g. `<strong>`, `<code>`, syntax-highlighted `<span>`) are preserved as-is and rendered via `dangerouslySetInnerHTML` in `SkillView` — no content changes, only module format changes.

---

## 3. Components & State

### Skill layout (`app/skill/layout.tsx`) — `'use client'`

Holds persistent shell state:
- `activeLevel: 'all' | 'junior' | 'middle' | 'senior'`
- `quizMode: null | 'flashcard' | 'global-quiz' | 'level-check'`

Reads `usePathname()` to derive the active skill ID and current index in `ALL_SKILLS`. Renders `<Sidebar>`, `<TopBar>`, `<MobileBottomNav>`, and quiz overlay components.

### Skill page (`app/skill/[id]/page.tsx`) — Server Component

```ts
export async function generateStaticParams() {
  return ALL_SKILLS.map(s => ({ id: s.id }))
}
```

Passes the skill object to `<SkillView>` as a prop. No client JS required for content rendering.

### Navigation

- `<Sidebar>` uses `<Link href={`/skill/${skill.id}`}>` for each item.
- TopBar Prev/Next buttons use `useRouter().push()`.
- Current index derived from `ALL_SKILLS.findIndex(s => s.id === currentSkillId)`.

### Auth

- Single `createBrowserClient()` from `@supabase/ssr` in `lib/supabase.ts`.
- `AuthProvider` context in `app/layout.tsx` exposes `currentUser` and auth actions.
- All Supabase calls (thumbs-up, feedback, sign-in, sign-out) move from `supabase.js` global functions into components that consume the context.

### Quiz modes

`FlashcardMode`, `GlobalQuizMode`, and `LevelCheckMode` are full-screen overlay components rendered inside the skill layout when `quizMode !== null`. Logic ported from `js/flashcard.js`, `js/global-quiz.js`, `js/level-check.js` with DOM manipulation replaced by React state.

---

## 4. CSS & Styling

`css/styles.css` moves to `app/globals.css` unchanged — all class names, CSS variables, and mobile styles are preserved. No CSS rewrite.

Google Fonts `<link>` tags replaced with Next.js font imports in `app/layout.tsx`:
```ts
import { Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google'
```
This gives automatic font optimization (self-hosted, no layout shift) at no extra effort.

All component class names stay identical (`sidebar`, `sb-skill`, `topbar`, `skill-view`, etc.) so the CSS works without changes.

---

## 5. Deployment & Config

**`next.config.ts`** — minimal:
```ts
import type { NextConfig } from 'next'
const nextConfig: NextConfig = {}
export default nextConfig
```
Vercel handles Next.js App Router routing natively. No `output: 'export'` needed — keeps SSR/ISR available for future use.

**`vercel.json`** — delete the current file. Vercel auto-detects Next.js.

**Environment variables** move from hardcoded `js/supabase.js` to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://dxxljcnszoxeuinpikrf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

**Key dependencies:**
```json
{
  "dependencies": {
    "next": "^15",
    "react": "^19",
    "react-dom": "^19",
    "@supabase/ssr": "^0.5",
    "@supabase/supabase-js": "^2"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/react": "^19",
    "@types/react-dom": "^19"
  }
}
```

---

## Out of Scope

- No CSS refactor — existing styles are preserved verbatim.
- No new features — this is a pure migration.
- No data content changes — the four data files are converted in format only.
- No server-side auth — Supabase auth remains client-side only.
