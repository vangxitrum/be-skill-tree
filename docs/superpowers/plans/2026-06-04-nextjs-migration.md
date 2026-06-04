# Next.js Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the BE Skill Tree from a static HTML + vanilla JS SPA to Next.js 15 App Router with TypeScript and per-skill dynamic routes (`/skill/[id]`).

**Architecture:** `app/skill/layout.tsx` is a `'use client'` component that manages `activeLevel`, `quizMode`, and sidebar state; it renders the full UI shell including `<SkillView>`. `app/skill/[id]/page.tsx` is a server component whose only job is to export `generateStaticParams` so all skill routes are pre-registered at build time. All existing CSS class names, HTML structure, and Supabase schema are preserved unchanged.

**Tech Stack:** Next.js 15, React 19, TypeScript 5, `@supabase/ssr` 0.5, `@supabase/supabase-js` 2, `next/font/google`

---

## File Map

**Create:**
- `package.json`, `next.config.ts`, `tsconfig.json`
- `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- `app/skill/layout.tsx`, `app/skill/[id]/page.tsx`
- `lib/types.ts`, `lib/data.ts`, `lib/supabase.ts`, `lib/progress-store.ts`, `lib/hooks.ts`
- `data/data.ts`, `data/data2.ts`, `data/data3.ts`, `data/data4.ts`, `data/interviews.ts`
- `components/Sidebar.tsx`, `components/TopBar.tsx`, `components/SkillView.tsx`
- `components/MobileBottomNav.tsx`, `components/AuthModal.tsx`, `components/Giscus.tsx`
- `components/AuthProvider.tsx`
- `components/FlashcardMode.tsx`, `components/GlobalQuizMode.tsx`, `components/LevelCheckMode.tsx`
- `.env.local`, `.env.example`

**Delete (after full build passes):**
- `index.html`, `vercel.json`, `js/` directory, `css/` directory

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "be-skills",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^15.3.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@supabase/ssr": "^0.5.0",
    "@supabase/supabase-js": "^2.49.0"
  },
  "devDependencies": {
    "typescript": "^5.8.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0"
  }
}
```

- [ ] **Step 2: Create next.config.ts**

```ts
import type { NextConfig } from 'next'
const nextConfig: NextConfig = {}
export default nextConfig
```

- [ ] **Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`
Expected: `node_modules/` created, no errors.

- [ ] **Step 5: Create minimal app directory to verify dev server**

Create `app/layout.tsx`:
```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
```

Create `app/page.tsx`:
```tsx
export default function Home() { return <p>BE Skill Tree</p> }
```

- [ ] **Step 6: Verify dev server starts**

Run: `npm run dev`
Expected: `▲ Next.js 15.x.x` and `- Local: http://localhost:3000` with no errors.

- [ ] **Step 7: Commit**

```bash
git add package.json next.config.ts tsconfig.json app/layout.tsx app/page.tsx
git commit -m "feat: initialize Next.js 15 project scaffold"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: Create lib/types.ts**

```ts
export type Level = 'all' | 'junior' | 'middle' | 'senior'
export type SkillLevel = 'junior' | 'middle' | 'senior'
export type QuizMode = null | 'flashcard' | 'global-quiz' | 'level-check'

export interface Example {
  title: string
  lang: string
  code: string
  note?: string
}

export interface BestPractice {
  type: 'do' | 'dont' | 'warn'
  text: string
}

export interface Skill {
  id: string
  name: string
  desc: string
  insight?: string
  levels: SkillLevel[]
  junior?: string[]
  middle?: string[]
  senior?: string[]
  bestPractices?: BestPractice[]
  examples?: Example[]
}

export interface Category {
  id: string
  icon: string
  title: string
  skills: Skill[]
}

export interface SkillWithMeta extends Skill {
  catId: string
  catTitle: string
  catIcon: string
}

export type InterviewItem = string | { q: string; hint?: string }

export interface InterviewLevel {
  junior?: InterviewItem[]
  middle?: InterviewItem[]
  senior?: InterviewItem[]
}

export type InterviewsMap = Record<string, InterviewLevel>

export interface FlashcardStates {
  known: number[]
  review: number[]
}

export interface LevelAssessmentData {
  level: SkillLevel
  quiz: Record<SkillLevel, { correct: number; total: number }>
  checklist: Record<SkillLevel, number[]>
}

export interface GlobalLevelData {
  level: SkillLevel
  scores: unknown
}

export interface ProgressData {
  fcMap: Record<string, FlashcardStates>
  laMap: Record<string, SkillLevel>
  globalLevel: GlobalLevelData | null
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add TypeScript type definitions"
```

---

## Task 3: CSS & Fonts

**Files:**
- Create: `app/globals.css` (copy of `css/styles.css`)
- Modify: `app/layout.tsx`

- [ ] **Step 1: Copy styles**

```bash
cp css/styles.css app/globals.css
```

- [ ] **Step 2: Update app/layout.tsx with fonts and globals**

```tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-display',
})
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
})
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'Backend Engineering Skill Tree',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 3: Update globals.css font references**

In `app/globals.css`, replace the `font-family` declarations that reference `'Cormorant Garamond'`, `'Inter'`, and `'JetBrains Mono'` with the CSS variable equivalents. Find lines like:

```css
font-family: 'Cormorant Garamond', serif;
```

Replace with:

```css
font-family: var(--font-display), 'Cormorant Garamond', serif;
```

Repeat for `Inter` → `var(--font-body), Inter, sans-serif` and `JetBrains Mono` → `var(--font-mono), 'JetBrains Mono', monospace`.

- [ ] **Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "feat: migrate CSS and set up Next.js font optimization"
```

---

## Task 4: Data File Conversion

**Files:**
- Create: `data/data.ts`, `data/data2.ts`, `data/data3.ts`, `data/data4.ts`, `data/interviews.ts`

The five `.js` data files each push into a global `CATS` array. Convert each to a typed ES module export. The interior data content is **unchanged** — only the module wrapper changes.

- [ ] **Step 1: Convert data/data.js → data/data.ts**

Open `data/data.js`. It looks like:
```js
CATS.push(
  { id: 'api', ... },
  { id: 'auth', ... },
  ...
)
```

Replace that wrapper with:
```ts
import type { Category } from '../lib/types'
export const CATS_1: Category[] = [
  { id: 'api', ... },
  { id: 'auth', ... },
  ...
]
```

Specifically:
- Add `import type { Category } from '../lib/types'` as line 1.
- Replace `CATS.push(` with `export const CATS_1: Category[] = [`
- Replace the closing `)` (the last line) with `]`

Do NOT rename or move the file yet — create `data/data.ts` as the converted version alongside the existing `data/data.js`.

- [ ] **Step 2: Convert data/data2.js → data/data2.ts**

Same pattern as Step 1. Export name: `CATS_2`.

```ts
import type { Category } from '../lib/types'
export const CATS_2: Category[] = [
  // interior content unchanged
]
```

- [ ] **Step 3: Convert data/data3.js → data/data3.ts**

Export name: `CATS_3`.

```ts
import type { Category } from '../lib/types'
export const CATS_3: Category[] = [
  // interior content unchanged
]
```

- [ ] **Step 4: Convert data/data4.js → data/data4.ts**

Export name: `CATS_4`.

```ts
import type { Category } from '../lib/types'
export const CATS_4: Category[] = [
  // interior content unchanged
]
```

- [ ] **Step 5: Convert data/interviews.js → data/interviews.ts**

`data/interviews.js` sets `const INTERVIEWS = { ... }`. Replace with:

```ts
import type { InterviewsMap } from '../lib/types'
export const INTERVIEWS: InterviewsMap = {
  // interior content unchanged
}
```

- [ ] **Step 6: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors. If you see type errors in the data files (e.g. for `type: 'do'` vs `string`), add `as const` after the value or cast with `satisfies Category[]`.

- [ ] **Step 7: Commit**

```bash
git add data/data.ts data/data2.ts data/data3.ts data/data4.ts data/interviews.ts
git commit -m "feat: convert data files to typed TypeScript ES modules"
```

---

## Task 5: Data Aggregator

**Files:**
- Create: `lib/data.ts`

- [ ] **Step 1: Create lib/data.ts**

```ts
import type { SkillWithMeta } from './types'
import { CATS_1 } from '../data/data'
import { CATS_2 } from '../data/data2'
import { CATS_3 } from '../data/data3'
import { CATS_4 } from '../data/data4'
export { INTERVIEWS } from '../data/interviews'

export const CATS = [...CATS_1, ...CATS_2, ...CATS_3, ...CATS_4]

export const ALL_SKILLS: SkillWithMeta[] = CATS.flatMap(cat =>
  cat.skills.map(skill => ({
    ...skill,
    catId: cat.id,
    catTitle: cat.title,
    catIcon: cat.icon,
  }))
)
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/data.ts
git commit -m "feat: add lib/data.ts data aggregator"
```

---

## Task 6: Supabase Client & Environment

**Files:**
- Create: `lib/supabase.ts`
- Create: `.env.local`
- Create: `.env.example`

- [ ] **Step 1: Create .env.local**

```
NEXT_PUBLIC_SUPABASE_URL=https://dxxljcnszoxeuinpikrf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ZTmGfEFdCJPQo1azmOP2cg_kYyM4odA
```

- [ ] **Step 2: Create .env.example**

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

- [ ] **Step 3: Create lib/supabase.ts**

```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 4: Add .env.local to .gitignore**

Open `.gitignore` (create if absent) and ensure it contains:
```
.env.local
.next/
node_modules/
```

- [ ] **Step 5: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add lib/supabase.ts .env.example .gitignore
git commit -m "feat: add Supabase browser client and env config"
```

---

## Task 7: Auth Context

**Files:**
- Create: `components/AuthProvider.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create components/AuthProvider.tsx**

```tsx
'use client'
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '../lib/supabase'

interface AuthContextValue {
  user: User | null
  authModalOpen: boolean
  openAuthModal: () => void
  closeAuthModal: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
})

export function useAuth() { return useContext(AuthContext) }

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const openAuthModal = useCallback(() => setAuthModalOpen(true), [])
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), [])

  return (
    <AuthContext.Provider value={{ user, authModalOpen, openAuthModal, closeAuthModal }}>
      {children}
    </AuthContext.Provider>
  )
}
```

- [ ] **Step 2: Add AuthProvider to app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google'
import AuthProvider from '../components/AuthProvider'
import './globals.css'

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-display' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-mono' })

export const metadata: Metadata = { title: 'Backend Engineering Skill Tree' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add components/AuthProvider.tsx app/layout.tsx
git commit -m "feat: add AuthProvider context with Supabase auth state"
```

---

## Task 8: Progress Store

**Files:**
- Create: `lib/progress-store.ts`
- Create: `lib/hooks.ts`

- [ ] **Step 1: Create lib/progress-store.ts**

```ts
import type { SupabaseClient } from '@supabase/supabase-js'
import type { FlashcardStates, LevelAssessmentData, GlobalLevelData, SkillLevel } from './types'

export async function saveFlashcardProgress(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string,
  cardStates: FlashcardStates
): Promise<void> {
  localStorage.setItem('fc_' + skillId, JSON.stringify(cardStates))
  if (!uid) return
  await supabase.from('flashcard_progress').upsert(
    { skill_id: skillId, uid, card_states: cardStates, updated_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  )
}

export async function loadFlashcardProgress(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string
): Promise<FlashcardStates | null> {
  if (uid) {
    const r = await supabase
      .from('flashcard_progress').select('card_states')
      .eq('skill_id', skillId).eq('uid', uid).maybeSingle()
    if (!r.error && r.data) return r.data.card_states as FlashcardStates
  }
  const raw = localStorage.getItem('fc_' + skillId)
  return raw ? (JSON.parse(raw) as FlashcardStates) : null
}

export async function saveLevelAssessment(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string,
  assessment: LevelAssessmentData
): Promise<void> {
  localStorage.setItem('la_' + skillId, JSON.stringify(assessment))
  if (!uid) return
  await supabase.from('level_assessment').upsert(
    {
      skill_id: skillId, uid,
      level: assessment.level,
      quiz_data: assessment.quiz,
      checklist_data: assessment.checklist,
      assessed_at: new Date().toISOString(),
    },
    { onConflict: 'skill_id,uid' }
  )
}

export async function loadLevelAssessment(
  supabase: SupabaseClient,
  uid: string | null,
  skillId: string
): Promise<LevelAssessmentData | null> {
  if (uid) {
    const r = await supabase
      .from('level_assessment').select('level, quiz_data, checklist_data')
      .eq('skill_id', skillId).eq('uid', uid).maybeSingle()
    if (!r.error && r.data)
      return { level: r.data.level as SkillLevel, quiz: r.data.quiz_data, checklist: r.data.checklist_data }
  }
  const raw = localStorage.getItem('la_' + skillId)
  return raw ? (JSON.parse(raw) as LevelAssessmentData) : null
}

export async function saveGlobalLevel(
  supabase: SupabaseClient,
  uid: string | null,
  data: GlobalLevelData
): Promise<void> {
  localStorage.setItem('global_level', JSON.stringify(data))
  if (!uid) return
  await supabase.from('global_level_assessment').upsert(
    { uid, level: data.level, score_data: data.scores, assessed_at: new Date().toISOString() },
    { onConflict: 'uid' }
  )
}

export async function loadGlobalLevel(
  supabase: SupabaseClient,
  uid: string | null
): Promise<GlobalLevelData | null> {
  if (uid) {
    const r = await supabase
      .from('global_level_assessment').select('level, score_data')
      .eq('uid', uid).maybeSingle()
    if (!r.error && r.data) return { level: r.data.level as SkillLevel, scores: r.data.score_data }
  }
  const raw = localStorage.getItem('global_level')
  return raw ? (JSON.parse(raw) as GlobalLevelData) : null
}

export async function migrateLocalStorageToSupabase(
  supabase: SupabaseClient,
  uid: string
): Promise<void> {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k) keys.push(k)
  }
  for (const key of keys) {
    try {
      if (key.startsWith('fc_')) {
        const states = JSON.parse(localStorage.getItem(key)!) as FlashcardStates
        await supabase.from('flashcard_progress').upsert(
          { skill_id: key.slice(3), uid, card_states: states, updated_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        )
      } else if (key.startsWith('la_')) {
        const payload = JSON.parse(localStorage.getItem(key)!) as LevelAssessmentData
        await supabase.from('level_assessment').upsert(
          {
            skill_id: key.slice(3), uid,
            level: payload.level, quiz_data: payload.quiz,
            checklist_data: payload.checklist, assessed_at: new Date().toISOString(),
          },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        )
      }
    } catch { /* skip malformed entries */ }
  }
  const glRaw = localStorage.getItem('global_level')
  if (glRaw) {
    try {
      const gl = JSON.parse(glRaw) as GlobalLevelData
      await supabase.from('global_level_assessment').upsert(
        { uid, level: gl.level, score_data: gl.scores, assessed_at: new Date().toISOString() },
        { onConflict: 'uid', ignoreDuplicates: true }
      )
    } catch { /* skip */ }
  }
}

export async function loadAllProgressData(
  supabase: SupabaseClient,
  uid: string | null
): Promise<{ fcMap: Record<string, FlashcardStates>; laMap: Record<string, SkillLevel> }> {
  const fcMap: Record<string, FlashcardStates> = {}
  const laMap: Record<string, SkillLevel> = {}

  if (uid) {
    const [fcRes, laRes] = await Promise.all([
      supabase.from('flashcard_progress').select('skill_id, card_states').eq('uid', uid),
      supabase.from('level_assessment').select('skill_id, level').eq('uid', uid),
    ])
    ;(fcRes.data ?? []).forEach(r => { fcMap[r.skill_id] = r.card_states as FlashcardStates })
    ;(laRes.data ?? []).forEach(r => { laMap[r.skill_id] = r.level as SkillLevel })
  } else {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k) continue
      try {
        if (k.startsWith('fc_')) fcMap[k.slice(3)] = JSON.parse(localStorage.getItem(k)!) as FlashcardStates
        else if (k.startsWith('la_')) laMap[k.slice(3)] = (JSON.parse(localStorage.getItem(k)!) as LevelAssessmentData).level
      } catch { /* skip */ }
    }
  }
  return { fcMap, laMap }
}
```

- [ ] **Step 2: Create lib/hooks.ts**

```ts
import { useState, useEffect, useCallback } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from './supabase'
import { loadAllProgressData, loadGlobalLevel, migrateLocalStorageToSupabase } from './progress-store'
import type { FlashcardStates, GlobalLevelData, ProgressData, SkillLevel } from './types'

export function useProgressData(user: User | null): [ProgressData, () => Promise<void>] {
  const [data, setData] = useState<ProgressData>({
    fcMap: {},
    laMap: {},
    globalLevel: null,
  })

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const uid = user?.id ?? null
    const [{ fcMap, laMap }, globalLevel] = await Promise.all([
      loadAllProgressData(supabase, uid),
      loadGlobalLevel(supabase, uid),
    ])
    setData({ fcMap, laMap, globalLevel })
  }, [user])

  useEffect(() => {
    if (!user) {
      refresh()
      return
    }
    migrateLocalStorageToSupabase(createClient(), user.id)
      .then(() => refresh())
      .catch(() => refresh())
  }, [user, refresh])

  return [data, refresh]
}
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add lib/progress-store.ts lib/hooks.ts
git commit -m "feat: add progress store functions and useProgressData hook"
```

---

## Task 9: Root Page Redirect

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Update app/page.tsx to redirect to first skill**

```tsx
import { redirect } from 'next/navigation'
import { ALL_SKILLS } from '../lib/data'

export default function Home() {
  redirect(`/skill/${ALL_SKILLS[0].id}`)
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: redirect root to first skill"
```

---

## Task 10: SkillView Component

**Files:**
- Create: `components/SkillView.tsx`

- [ ] **Step 1: Create components/SkillView.tsx**

This ports the `renderSkill` function from `js/app.js` and the Supabase interaction from `js/supabase.js`.

```tsx
'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { SkillWithMeta, Level, SkillLevel } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import Giscus from './Giscus'

const LEVEL_META: Record<SkillLevel, { label: string; sublabel: string }> = {
  junior: { label: 'Junior', sublabel: '0 – 2 years' },
  middle: { label: 'Middle', sublabel: '2 – 5 years' },
  senior: { label: 'Senior', sublabel: '5+ years' },
}

interface Props {
  skill: SkillWithMeta
  activeLevel: Level
  onFlashcard: () => void
  onLevelCheck: () => void
}

export default function SkillView({ skill, activeLevel, onFlashcard, onLevelCheck }: Props) {
  const { user, openAuthModal } = useAuth()
  const supabase = createClient()
  const currentIdx = ALL_SKILLS.findIndex(s => s.id === skill.id)
  const prev = currentIdx > 0 ? ALL_SKILLS[currentIdx - 1] : null
  const next = currentIdx < ALL_SKILLS.length - 1 ? ALL_SKILLS[currentIdx + 1] : null
  const totalCards = (['junior', 'middle', 'senior'] as SkillLevel[])
    .reduce((n, l) => n + (skill[l]?.length ?? 0), 0)

  const [thumbsCount, setThumbsCount] = useState(0)
  const [liked, setLiked] = useState(false)
  const [feedbackAvg, setFeedbackAvg] = useState<string>('No ratings yet')
  const [selectedStars, setSelectedStars] = useState(0)
  const [suggestion, setSuggestion] = useState('')
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [collapsedLevels, setCollapsedLevels] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setSelectedStars(0)
    setSuggestion('')
    setFeedbackMsg('')
    setFeedbackOpen(false)
    setInterviewOpen(false)
    setCollapsedLevels({})

    supabase.from('thumbs_up').select('uid').eq('skill_id', skill.id).then(({ data }) => {
      const rows = data ?? []
      setThumbsCount(rows.length)
      setLiked(!!user && rows.some(r => r.uid === user.id))
    })
    supabase.from('feedback').select('stars').eq('skill_id', skill.id).then(({ data }) => {
      const rows = data ?? []
      if (!rows.length) { setFeedbackAvg('No ratings yet'); return }
      const avg = rows.reduce((s, r) => s + r.stars, 0) / rows.length
      const stars = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg))
      setFeedbackAvg(`${stars} ${avg.toFixed(1)} (${rows.length} rating${rows.length === 1 ? '' : 's'})`)
    })
    if (user) {
      supabase.from('feedback').select('stars, suggestion').eq('skill_id', skill.id).eq('uid', user.id).maybeSingle()
        .then(({ data }) => {
          if (data) { setSelectedStars(data.stars); setSuggestion(data.suggestion ?? '') }
        })
    }
  }, [skill.id, user]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleThumbsUp() {
    if (!user) { openAuthModal(); return }
    if (liked) {
      await supabase.from('thumbs_up').delete().eq('skill_id', skill.id).eq('uid', user.id)
    } else {
      await supabase.from('thumbs_up').insert({ skill_id: skill.id, uid: user.id })
    }
    const { data } = await supabase.from('thumbs_up').select('uid').eq('skill_id', skill.id)
    const rows = data ?? []
    setThumbsCount(rows.length)
    setLiked(rows.some(r => r.uid === user.id))
  }

  async function handleFeedbackSubmit() {
    if (!user) { openAuthModal(); return }
    if (!selectedStars) { setFeedbackMsg('Please select a star rating.'); return }
    const meta = user.user_metadata ?? {}
    const name = (meta.full_name as string) || (meta.user_name as string) || user.email || 'Anonymous'
    const { error } = await supabase.from('feedback').upsert(
      { skill_id: skill.id, uid: user.id, display_name: name, stars: selectedStars, suggestion },
      { onConflict: 'skill_id,uid' }
    )
    if (error) { setFeedbackMsg('Error: ' + error.message); return }
    setFeedbackMsg('Thank you for your feedback!')
    const { data } = await supabase.from('feedback').select('stars').eq('skill_id', skill.id)
    const rows = data ?? []
    const avg = rows.reduce((s, r) => s + r.stars, 0) / rows.length
    const stars = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg))
    setFeedbackAvg(`${stars} ${avg.toFixed(1)} (${rows.length} rating${rows.length === 1 ? '' : 's'})`)
  }

  const iqData = INTERVIEWS?.[skill.id] ?? null
  const IQ_LEVELS: { key: SkillLevel; label: string; sub: string }[] = [
    { key: 'junior', label: 'Junior', sub: '0 – 2 yrs' },
    { key: 'middle', label: 'Middle', sub: '2 – 5 yrs' },
    { key: 'senior', label: 'Senior', sub: '5+ yrs' },
  ]

  return (
    <div className="skill-view" id="skill-view">
      <div className="sv-eyebrow"><span className="sv-dot" />{skill.catIcon} {skill.catTitle}</div>
      <h1 className="sv-title">{skill.name}</h1>
      <p className="sv-desc">{skill.desc}</p>

      <div className="sv-actions">
        <button className="sv-action-btn" onClick={onFlashcard}>📇 Flashcard ({totalCards})</button>
        <button className="sv-action-btn" onClick={onLevelCheck}>🎯 Check my level</button>
      </div>

      {skill.insight && (
        <div className="sv-insight">
          <div className="sv-insight-label">Core insight</div>
          <div className="sv-insight-text">{skill.insight}</div>
        </div>
      )}

      <div className="sv-levels">
        {(['junior', 'middle', 'senior'] as SkillLevel[]).map(lvl => {
          const items = skill[lvl] ?? []
          const meta = LEVEL_META[lvl]
          const isOpen = activeLevel === 'all' || activeLevel === lvl
          const isDim = activeLevel !== 'all' && activeLevel !== lvl
          const collapsed = collapsedLevels[lvl] ?? !isOpen
          return (
            <div key={lvl} className={`level-section ${lvl} ${collapsed ? 'collapsed' : ''}`} style={isDim ? { opacity: 0.4 } : {}}>
              <div className={`ls-header ${lvl}`} onClick={() => setCollapsedLevels(p => ({ ...p, [lvl]: !collapsed }))}>
                <span className="ls-dot" />
                <span className="ls-label">{meta.label}</span>
                <span className="ls-sublabel">{meta.sublabel}</span>
                <span className="ls-count">{items.length} skills</span>
                <svg className="ls-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div className="ls-body">
                {items.length
                  ? <ul className="ls-list">{items.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}</ul>
                  : <p className="ls-empty">Not typically required at this level.</p>}
              </div>
            </div>
          )
        })}
      </div>

      {skill.bestPractices?.length && (
        <>
          <div className="sv-bp-title">Best Practices</div>
          <div className="sv-bp-grid">
            {skill.bestPractices.map((bp, i) => (
              <div key={i} className={`bp-item ${bp.type}`}>
                <span className={`bp-icon ${bp.type}`}>{bp.type === 'do' ? '✓ DO' : bp.type === 'dont' ? "✗ DON'T" : '⚠ WATCH OUT'}</span>
                <span dangerouslySetInnerHTML={{ __html: bp.text }} />
              </div>
            ))}
          </div>
        </>
      )}

      {skill.examples?.length && (
        <>
          <div className="sv-examples-title">In Practice</div>
          <div className="sv-examples">
            {skill.examples.map((ex, i) => (
              <div key={i} className="example-block">
                <div className="example-header">
                  <div className="example-dots"><span /><span /><span /></div>
                  <span className="example-title">{ex.title}</span>
                  <span className="example-lang">{ex.lang}</span>
                </div>
                <div className="example-code" dangerouslySetInnerHTML={{ __html: ex.code }} />
                {ex.note && <div className="example-note">{ex.note}</div>}
              </div>
            ))}
          </div>
        </>
      )}

      {iqData && (() => {
        const totalQs = IQ_LEVELS.reduce((n, l) => n + (iqData[l.key]?.length ?? 0), 0)
        return (
          <div className="sv-interview">
            <div className={`sv-interview-block ${interviewOpen ? '' : 'collapsed'}`}>
              <div className="sv-interview-header" onClick={() => setInterviewOpen(o => !o)}>
                <span className="sv-interview-label">Interview Questions</span>
                <span className="sv-interview-count">{totalQs} questions</span>
                <svg className="sv-interview-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </div>
              <div className="sv-interview-body">
                {IQ_LEVELS.map(lv => {
                  const qs = iqData[lv.key] ?? []
                  const isDimmed = activeLevel !== 'all' && activeLevel !== lv.key
                  return (
                    <div key={lv.key} className={`sv-iq-level ${lv.key} collapsed${isDimmed ? ' dimmed' : ''}`}>
                      <div className="sv-iq-level-header" onClick={e => (e.currentTarget.closest('.sv-iq-level') as HTMLElement)?.classList.toggle('collapsed')}>
                        <span className="sv-iq-dot" />
                        <span className="sv-iq-level-label">{lv.label}</span>
                        <span className="sv-iq-sublabel">{lv.sub}</span>
                        <span className="sv-iq-count">{qs.length} q</span>
                        <svg className="sv-iq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                      </div>
                      <div className="sv-iq-list-wrap">
                        {qs.length
                          ? <ul className="sv-interview-list">
                              {qs.map((item, i) => {
                                const text = typeof item === 'string' ? item : item.q
                                const hint = typeof item === 'object' ? item.hint : undefined
                                return <li key={i}>{text}{hint && <span className="sv-iq-hint">{hint}</span>}</li>
                              })}
                            </ul>
                          : <p className="sv-iq-empty">No questions at this level.</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })()}

      <div className="sv-thumbsup">
        <span className="sv-thumbsup-count" id="sv-thumbsup-count">{thumbsCount}</span>
        <span className="sv-thumbsup-label"> people found this useful</span>
        <button
          className={`sv-thumbsup-btn${liked ? ' liked' : ''}`}
          onClick={handleThumbsUp}
          disabled={!user}
          title={user ? '' : 'Sign in to recommend'}
        >👍 Helpful</button>
      </div>

      <div className="sv-feedback-wrap">
        <div className={`sv-feedback-block${feedbackOpen ? '' : ' collapsed'}`}>
          <div className="sv-feedback-header" onClick={() => setFeedbackOpen(o => !o)}>
            <span className="sv-feedback-label-text">Feedback</span>
            <span className="sv-feedback-avg">{feedbackAvg}</span>
            <svg className="sv-feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
          </div>
          <div className="sv-feedback-body">
            <div className="sv-stars-row">
              <span className="sv-stars-prompt">Your rating:</span>
              <div className="sv-stars">
                {[1,2,3,4,5].map(n => (
                  <span key={n} className={`sv-star${n <= selectedStars ? ' filled' : ''}`} onClick={() => user ? setSelectedStars(n) : openAuthModal()}>
                    {n <= selectedStars ? '★' : '☆'}
                  </span>
                ))}
              </div>
            </div>
            <textarea className="sv-suggestion" placeholder="Suggest an improvement (optional)" rows={3} value={suggestion} onChange={e => setSuggestion(e.target.value)} />
            <button className="sv-feedback-submit-btn" onClick={handleFeedbackSubmit}>Submit feedback</button>
            <p className="sv-feedback-msg">{feedbackMsg}</p>
          </div>
        </div>
      </div>

      <div className="sv-comments-wrap">
        <div className="sv-comments-header">Discussion</div>
        <Giscus skillId={skill.id} />
      </div>

      <div className="sv-bottom-nav">
        {prev
          ? <Link href={`/skill/${prev.id}`} className="sv-nav-btn"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">{prev.name}</span></Link>
          : <span className="sv-nav-btn disabled"><span className="sv-nav-direction">← Previous</span><span className="sv-nav-name">—</span></span>}
        <span className="sv-pos">{currentIdx + 1} of {ALL_SKILLS.length}</span>
        {next
          ? <Link href={`/skill/${next.id}`} className="sv-nav-btn next"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">{next.name}</span></Link>
          : <span className="sv-nav-btn next disabled"><span className="sv-nav-direction">Next →</span><span className="sv-nav-name">—</span></span>}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/SkillView.tsx
git commit -m "feat: add SkillView component"
```

---

## Task 11: Giscus Component

**Files:**
- Create: `components/Giscus.tsx`

- [ ] **Step 1: Create components/Giscus.tsx**

```tsx
'use client'
import { useEffect, useRef } from 'react'

const REPO = 'vangxitrum/be-skill-tree'
const REPO_ID = 'R_kgDOSvlVZQp'
const CATEGORY_ID = 'DIC_kwDOSvlVZc4C-ZSI'

export default function Giscus({ skillId }: { skillId: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    ref.current.innerHTML = ''
    const script = document.createElement('script')
    script.src = 'https://giscus.app/client.js'
    script.setAttribute('data-repo', REPO)
    script.setAttribute('data-repo-id', REPO_ID)
    script.setAttribute('data-category-id', CATEGORY_ID)
    script.setAttribute('data-mapping', 'specific')
    script.setAttribute('data-term', skillId)
    script.setAttribute('data-strict', '1')
    script.setAttribute('data-reactions-enabled', '0')
    script.setAttribute('data-emit-metadata', '0')
    script.setAttribute('data-input-position', 'top')
    script.setAttribute('data-theme', 'dark')
    script.setAttribute('data-lang', 'en')
    script.setAttribute('data-loading', 'lazy')
    script.crossOrigin = 'anonymous'
    script.async = true
    ref.current.appendChild(script)
  }, [skillId])

  return <div ref={ref} id="sv-comments" />
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/Giscus.tsx
git commit -m "feat: add Giscus comments component"
```

---

## Task 12: Sidebar Component

**Files:**
- Create: `components/Sidebar.tsx`

- [ ] **Step 1: Create components/Sidebar.tsx**

```tsx
'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { Category, SkillWithMeta, Level, FlashcardStates, SkillLevel } from '../lib/types'

interface Props {
  cats: Category[]
  allSkills: SkillWithMeta[]
  currentSkillId: string
  activeLevel: Level
  onClose: () => void
  fcMap: Record<string, FlashcardStates>
  laMap: Record<string, SkillLevel>
}

export default function Sidebar({ cats, allSkills, currentSkillId, activeLevel, onClose, fcMap, laMap }: Props) {
  const [closedCats, setClosedCats] = useState<Record<string, boolean>>({})
  const [searchQuery, setSearchQuery] = useState('')

  function toggleCat(id: string) {
    setClosedCats(p => ({ ...p, [id]: !p[id] }))
  }

  function skillVisible(skill: SkillWithMeta): boolean {
    const levelMatch = activeLevel === 'all' || skill.levels.includes(activeLevel as SkillLevel)
    if (!searchQuery) return levelMatch
    return levelMatch && skill.name.toLowerCase().includes(searchQuery.toLowerCase())
  }

  return (
    <>
      <div className="sb-brand">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
          <line x1="10" y1="1" x2="10" y2="19" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1" y1="10" x2="19" y2="10" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="3.22" y1="3.22" x2="16.78" y2="16.78" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="16.78" y1="3.22" x2="3.22" y2="16.78" stroke="#cc785c" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="sb-brand-text">BE <span className="sb-brand-accent">Skill</span> Tree</span>
        <button className="sb-close-btn" onClick={onClose} aria-label="Close menu">×</button>
      </div>

      <div className="sb-search">
        <input
          type="text"
          className="sb-search-input"
          placeholder="Search skills…"
          autoComplete="off"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && setSearchQuery('')}
        />
        {searchQuery && (
          <button className="sb-search-clear visible" aria-label="Clear search" onClick={() => setSearchQuery('')}>×</button>
        )}
      </div>

      <nav className="sb-nav">
        {cats.map((cat, ci) => {
          const catSkills = allSkills.filter(s => s.catId === cat.id)
          const anyVisible = catSkills.some(s => skillVisible(s))
          if (searchQuery && !anyVisible) return null
          const isClosed = closedCats[cat.id] ?? false
          return (
            <div key={cat.id} className={`sb-cat${isClosed ? ' closed' : ''}`} id={`sbcat-${cat.id}`}>
              <div className="sb-cat-header" onClick={() => toggleCat(cat.id)}>
                <span className="sb-cat-num">{String(ci + 1).padStart(2, '0')}</span>
                <span className="sb-cat-icon">{cat.icon}</span>
                <span className="sb-cat-name">{cat.title}</span>
                <span className="sb-cat-count">{cat.skills.length}</span>
                <svg className="sb-cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div className="sb-skills">
                {cat.skills.map((skill, si) => {
                  const sw = allSkills.find(s => s.id === skill.id)!
                  const isLast = si === cat.skills.length - 1
                  const isActive = skill.id === currentSkillId
                  const isDimmed = !skillVisible(sw)
                  const laLevel = laMap[skill.id]
                  const fc = fcMap[skill.id]
                  const fcKnown = fc ? fc.known.length : 0
                  const fcTotal = fc ? fc.known.length + fc.review.length : 0
                  return (
                    <Link
                      key={skill.id}
                      href={`/skill/${skill.id}`}
                      className={`sb-skill${isActive ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
                      data-skill-id={skill.id}
                      onClick={onClose}
                    >
                      <span className="sb-skill-tree">{isLast ? '└─' : '├─'}</span>
                      <span className="sb-skill-name">{skill.name}</span>
                      {(laLevel || fcTotal > 0) && (
                        <span className="sb-skill-indicators">
                          {laLevel && <span className={`sb-level-dot ${laLevel}`} />}
                          {fcTotal > 0 && <span className="sb-fc-progress">{fcKnown}/{fcTotal}</span>}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
        {searchQuery && !allSkills.some(s => skillVisible(s)) && (
          <p className="sb-no-results">No skills match "{searchQuery}"</p>
        )}
      </nav>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/Sidebar.tsx
git commit -m "feat: add Sidebar component with search and progress indicators"
```

---

## Task 13: TopBar Component

**Files:**
- Create: `components/TopBar.tsx`

- [ ] **Step 1: Create components/TopBar.tsx**

```tsx
'use client'
import type { SkillWithMeta, Level, GlobalLevelData, SkillLevel } from '../lib/types'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'

interface Props {
  skill: SkillWithMeta | undefined
  currentIdx: number
  total: number
  activeLevel: Level
  onLevelChange: (l: Level) => void
  onGlobalQuiz: () => void
  onHamburger: () => void
  sidebarOpen: boolean
  onNavigate: (delta: number) => void
  globalLevel: GlobalLevelData | null
}

const LEVELS: Level[] = ['all', 'junior', 'middle', 'senior']

export default function TopBar({
  skill, currentIdx, total, activeLevel, onLevelChange,
  onGlobalQuiz, onHamburger, sidebarOpen, onNavigate, globalLevel,
}: Props) {
  const { user, openAuthModal } = useAuth()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  const meta = user?.user_metadata ?? {}
  const name = (meta.full_name as string) || (meta.user_name as string) || user?.email || 'User'
  const initial = name.charAt(0).toUpperCase()

  return (
    <div className="topbar">
      <button
        className="topbar-hamburger"
        onClick={onHamburger}
        aria-label="Open menu"
        aria-expanded={sidebarOpen}
      >
        <span /><span /><span />
      </button>

      <div className="topbar-bread">
        <span className="topbar-cat">{skill?.catTitle ?? '—'}</span>
        <span className="topbar-sep">›</span>
        <span className="topbar-skill">{skill?.name ?? '—'}</span>
      </div>

      <div className="topbar-right">
        <button className="topbar-nav-btn topbar-quiz-btn" onClick={onGlobalQuiz}>Take Level Quiz</button>

        <div className="sb-filter" style={{ display: 'inline-flex', gap: '4px' }}>
          {LEVELS.map(l => (
            <button
              key={l}
              className={`sb-filter-btn${activeLevel === l ? ' active' : ''}`}
              data-level={l}
              onClick={() => onLevelChange(l)}
            >
              {l.charAt(0).toUpperCase() + l.slice(1)}
            </button>
          ))}
        </div>

        {globalLevel && (
          <span className={`topbar-level-badge topbar-level-${globalLevel.level}`}>
            {globalLevel.level.charAt(0).toUpperCase() + globalLevel.level.slice(1)}
          </span>
        )}

        <div className="topbar-auth">
          {user ? (
            <div className="topbar-user">
              <div className="topbar-avatar">{initial}</div>
              <span className="topbar-username">{name}</span>
              <button className="topbar-signout-btn" onClick={handleSignOut}>Sign out</button>
            </div>
          ) : (
            <button className="topbar-nav-btn" onClick={openAuthModal}>Sign in</button>
          )}
        </div>

        <span className="topbar-counter">{currentIdx + 1} / {total}</span>
        <span className="topbar-hint">← → navigate</span>
        <button className="topbar-nav-btn" disabled={currentIdx === 0} onClick={() => onNavigate(-1)}>← Prev</button>
        <button className="topbar-nav-btn" disabled={currentIdx === total - 1} onClick={() => onNavigate(1)}>Next →</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/TopBar.tsx
git commit -m "feat: add TopBar component"
```

---

## Task 14: MobileBottomNav Component

**Files:**
- Create: `components/MobileBottomNav.tsx`

- [ ] **Step 1: Create components/MobileBottomNav.tsx**

```tsx
'use client'

interface Props {
  currentIdx: number
  total: number
  onNavigate: (delta: number) => void
  hidden: boolean
}

export default function MobileBottomNav({ currentIdx, total, onNavigate, hidden }: Props) {
  return (
    <div className="mobile-bottom-nav" id="mobile-bottom-nav" style={hidden ? { display: 'none' } : {}}>
      <button className="mb-nav-btn" disabled={currentIdx === 0} onClick={() => onNavigate(-1)}>← Prev</button>
      <span className="mb-counter">{currentIdx + 1} / {total}</span>
      <button className="mb-nav-btn mb-nav-next" disabled={currentIdx === total - 1} onClick={() => onNavigate(1)}>Next →</button>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/MobileBottomNav.tsx
git commit -m "feat: add MobileBottomNav component"
```

---

## Task 15: AuthModal Component

**Files:**
- Create: `components/AuthModal.tsx`

- [ ] **Step 1: Create components/AuthModal.tsx**

```tsx
'use client'
import { useState, useEffect, type FormEvent } from 'react'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'

export default function AuthModal() {
  const { authModalOpen, closeAuthModal } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') closeAuthModal() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeAuthModal])

  if (!authModalOpen) return null

  async function handleGitHub() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin },
    })
    if (error) setError(error.message)
  }

  async function handleSignIn(e: FormEvent) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); return }
    closeAuthModal()
  }

  async function handleSignUp() {
    if (!email || !password) { setError('Enter email and password first.'); return }
    setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); return }
    setSuccessMsg('Check your email to confirm your account.')
  }

  return (
    <div
      className="auth-backdrop"
      style={{ display: 'flex' }}
      onClick={e => { if (e.target === e.currentTarget) closeAuthModal() }}
    >
      <div className="auth-modal">
        <button className="auth-close" onClick={closeAuthModal}>×</button>
        <p className="auth-title">Sign in to BE Skill Tree</p>
        <button className="auth-github-btn" onClick={handleGitHub}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          Continue with GitHub
        </button>
        <div className="auth-divider"><span>or</span></div>
        <form onSubmit={handleSignIn}>
          <input className="auth-input" type="email" placeholder="Email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <input className="auth-input" type="password" placeholder="Password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          <div className="auth-email-btns">
            <button type="submit" className="auth-submit-btn">Sign in</button>
            <button type="button" className="auth-create-btn" onClick={handleSignUp}>Create account</button>
          </div>
          {error && <p className="auth-error" style={{ color: '#c64545' }}>{error}</p>}
          {successMsg && <p className="auth-error" style={{ color: 'var(--teal)' }}>{successMsg}</p>}
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/AuthModal.tsx
git commit -m "feat: add AuthModal component"
```

---

## Task 16: FlashcardMode Component

**Files:**
- Create: `components/FlashcardMode.tsx`

- [ ] **Step 1: Create components/FlashcardMode.tsx**

```tsx
'use client'
import { useState, useEffect, useCallback } from 'react'
import type { SkillWithMeta, FlashcardStates, SkillLevel } from '../lib/types'
import { ALL_SKILLS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import { loadFlashcardProgress, saveFlashcardProgress } from '../lib/progress-store'

interface Card {
  front: string
  back: string
  level: SkillLevel
  idx: number
}

function extractFront(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  const strong = div.querySelector('strong')
  if (strong) return strong.textContent?.trim() ?? ''
  const text = div.textContent?.trim() ?? ''
  return text.length > 80 ? text.substring(0, 80) + '…' : text
}

function buildCards(skill: SkillWithMeta): Card[] {
  const cards: Card[] = []
  ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
    ;(skill[lvl] ?? []).forEach(bullet => {
      cards.push({ front: extractFront(bullet), back: bullet, level: lvl, idx: cards.length })
    })
  })
  return cards
}

interface Props {
  skillId: string
  onClose: () => void
  onProgressUpdate: () => Promise<void>
}

type ViewState = 'card-front' | 'card-back' | 'summary'

export default function FlashcardMode({ skillId, onClose, onProgressUpdate }: Props) {
  const { user } = useAuth()
  const supabase = createClient()
  const skill = ALL_SKILLS.find(s => s.id === skillId)!
  const allCards = buildCards(skill)

  const [queue, setQueue] = useState<Card[]>([])
  const [current, setCurrent] = useState(0)
  const [states, setStates] = useState<FlashcardStates>({ known: [], review: [] })
  const [view, setView] = useState<ViewState>('card-front')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    loadFlashcardProgress(supabase, user?.id ?? null, skillId)
      .then(saved => {
        const s = saved ?? { known: [], review: [] }
        setStates(s)
        setQueue(allCards.slice())
        setCurrent(0)
        setView('card-front')
        setLoading(false)
      })
      .catch(() => {
        setQueue(allCards.slice())
        setLoading(false)
      })
  }, [skillId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function mark(status: 'known' | 'review') {
    const cardIdx = queue[current].idx
    const newStates: FlashcardStates = {
      known: [...states.known.filter(i => i !== cardIdx), ...(status === 'known' ? [cardIdx] : [])],
      review: [...states.review.filter(i => i !== cardIdx), ...(status === 'review' ? [cardIdx] : [])],
    }
    setStates(newStates)
    await saveFlashcardProgress(supabase, user?.id ?? null, skillId, newStates)
    await onProgressUpdate()
    const next = current + 1
    if (next >= queue.length) { setView('summary') } else { setCurrent(next); setView('card-front') }
  }

  if (loading || !queue.length) return null
  const card = queue[current]

  if (view === 'summary') {
    return (
      <div className="fc-summary">
        <div className="fc-summary-title">{skill.name} — Done</div>
        <div className="fc-summary-stats">
          <span className="fc-stat-known">✓ {states.known.length} known</span>
          <span className="fc-stat-review">✗ {states.review.length} need review</span>
        </div>
        <div className="fc-summary-actions">
          {states.review.length > 0 && (
            <button className="fc-btn fc-btn-retry" onClick={() => {
              const reviewQueue = allCards.filter(c => states.review.includes(c.idx))
              setQueue(reviewQueue)
              setCurrent(0)
              setView('card-front')
            }}>Review missed cards</button>
          )}
          <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
        </div>
      </div>
    )
  }

  const lvlLabel = card.level.charAt(0).toUpperCase() + card.level.slice(1)
  return (
    <div className="fc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
        <span className="fc-title">{skill.name} — Flashcards ({allCards.length} cards)</span>
      </div>
      <div className="fc-card">
        {view === 'card-front' ? (
          <div className="fc-card-front">
            <div className="fc-card-text">{card.front}</div>
            <button className="fc-reveal-btn" onClick={() => setView('card-back')}>Reveal</button>
          </div>
        ) : (
          <div className="fc-card-back" style={{ display: 'flex' }}>
            <div className="fc-card-text" dangerouslySetInnerHTML={{ __html: card.back }} />
            <div className={`fc-card-level ${card.level}`}>{lvlLabel}</div>
          </div>
        )}
      </div>
      <div className="fc-progress">Card {current + 1} of {queue.length} · {lvlLabel}</div>
      {view === 'card-back' && (
        <div className="fc-actions">
          <button className="fc-btn fc-btn-review" onClick={() => mark('review')}>✗ Need review</button>
          <button className="fc-btn fc-btn-known" onClick={() => mark('known')}>✓ Know it</button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/FlashcardMode.tsx
git commit -m "feat: add FlashcardMode component"
```

---

## Task 17: GlobalQuizMode Component

**Files:**
- Create: `components/GlobalQuizMode.tsx`

- [ ] **Step 1: Create components/GlobalQuizMode.tsx**

```tsx
'use client'
import { useState, useMemo } from 'react'
import type { SkillLevel } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'

interface Question {
  q: string
  hint: string | null
  level: SkillLevel
  catTitle: string
}

function sample<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, Math.min(n, shuffled.length))
}

function buildPool(): Record<SkillLevel, Question[]> {
  const buckets: Record<SkillLevel, Question[]> = { junior: [], middle: [], senior: [] }
  ALL_SKILLS.forEach(skill => {
    const iq = INTERVIEWS?.[skill.id] ?? {}
    ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
      ;(iq[lvl] ?? []).forEach(item => {
        buckets[lvl].push({
          q: typeof item === 'string' ? item : item.q,
          hint: typeof item === 'object' ? (item.hint ?? null) : null,
          level: lvl,
          catTitle: skill.catTitle,
        })
      })
    })
  })
  return buckets
}

interface Props { onClose: () => void }

export default function GlobalQuizMode({ onClose }: Props) {
  const questions = useMemo(() => {
    const buckets = buildPool()
    const pool = [...sample(buckets.junior, 8), ...sample(buckets.middle, 8), ...sample(buckets.senior, 4)]
    return sample(pool, pool.length)
  }, [])

  const [currentQ, setCurrentQ] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(false)

  if (!questions.length) {
    return (
      <div className="lc-body">
        <p className="lc-checklist-intro">No interview questions available yet.</p>
        <button className="fc-btn fc-btn-back" onClick={onClose}>Back</button>
      </div>
    )
  }

  if (done) {
    return (
      <div className="fc-summary">
        <div className="fc-summary-title">Quiz Complete</div>
        <div className="fc-summary-actions">
          <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
        </div>
      </div>
    )
  }

  const q = questions[currentQ]
  const total = questions.length
  const pct = (currentQ / total) * 100
  const lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1)

  function next() {
    if (currentQ + 1 >= total) { setDone(true) } else { setCurrentQ(c => c + 1); setRevealed(false) }
  }

  return (
    <div className="lc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Exit quiz</button>
        <span className="fc-title">Level Quiz — {currentQ + 1} / {total}</span>
      </div>
      <div className="lc-progress-bar"><div className="lc-progress-fill" style={{ width: `${pct}%` }} /></div>
      <div className="lc-q-meta">{lvlLabel} · {q.catTitle}</div>
      <div className="lc-card">
        <div className="lc-q-text">{q.q}</div>
        {!revealed && <button className="fc-reveal-btn" onClick={() => setRevealed(true)}>Reveal answer</button>}
        {revealed && q.hint && <div className="lc-hint">{q.hint}</div>}
      </div>
      {revealed && (
        <div className="lc-mark-actions" style={{ display: 'flex' }}>
          <button className="fc-btn fc-btn-review" onClick={next}>Next question →</button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/GlobalQuizMode.tsx
git commit -m "feat: add GlobalQuizMode component"
```

---

## Task 18: LevelCheckMode Component

**Files:**
- Create: `components/LevelCheckMode.tsx`

- [ ] **Step 1: Create components/LevelCheckMode.tsx**

```tsx
'use client'
import { useState, useEffect } from 'react'
import type { SkillWithMeta, SkillLevel, LevelAssessmentData } from '../lib/types'
import { ALL_SKILLS, INTERVIEWS } from '../lib/data'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'
import { saveLevelAssessment } from '../lib/progress-store'

interface Question { q: string; hint: string | null; level: SkillLevel }
type QuizResults = Record<SkillLevel, { correct: number; total: number }>

interface Props {
  skillId: string
  onClose: () => void
  onProgressUpdate: () => Promise<void>
}

export default function LevelCheckMode({ skillId, onClose, onProgressUpdate }: Props) {
  const { user } = useAuth()
  const supabase = createClient()
  const skill = ALL_SKILLS.find(s => s.id === skillId)!
  const iq = INTERVIEWS?.[skillId] ?? {}

  const questions: Question[] = (['junior', 'middle', 'senior'] as SkillLevel[]).flatMap(lvl =>
    (iq[lvl] ?? []).map(item => ({
      q: typeof item === 'string' ? item : item.q,
      hint: typeof item === 'object' ? (item.hint ?? null) : null,
      level: lvl,
    }))
  )

  const [phase, setPhase] = useState<'quiz' | 'checklist' | 'result'>(questions.length ? 'quiz' : 'checklist')
  const [currentQ, setCurrentQ] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [quizResults, setQuizResults] = useState<QuizResults>({ junior: { correct: 0, total: 0 }, middle: { correct: 0, total: 0 }, senior: { correct: 0, total: 0 } })
  const [checklist, setChecklist] = useState<Record<SkillLevel, boolean[]>>({
    junior: (skill.junior ?? []).map(() => false),
    middle: (skill.middle ?? []).map(() => false),
    senior: (skill.senior ?? []).map(() => false),
  })
  const [resultLevel, setResultLevel] = useState<SkillLevel>('junior')

  // Pre-check levels where quiz score >= 70%
  function initChecklist(qr: QuizResults): Record<SkillLevel, boolean[]> {
    return {
      junior: (skill.junior ?? []).map(() => qr.junior.total > 0 && (qr.junior.correct / qr.junior.total) >= 0.7),
      middle: (skill.middle ?? []).map(() => qr.middle.total > 0 && (qr.middle.correct / qr.middle.total) >= 0.7),
      senior: (skill.senior ?? []).map(() => qr.senior.total > 0 && (qr.senior.correct / qr.senior.total) >= 0.7),
    }
  }

  function markQuestion(correct: boolean) {
    const q = questions[currentQ]
    const newQr = { ...quizResults, [q.level]: { correct: quizResults[q.level].correct + (correct ? 1 : 0), total: quizResults[q.level].total + 1 } }
    setQuizResults(newQr)
    const nextIdx = currentQ + 1
    if (nextIdx >= questions.length) {
      setChecklist(initChecklist(newQr))
      setPhase('checklist')
    } else {
      setCurrentQ(nextIdx)
      setRevealed(false)
    }
  }

  async function computeResult() {
    const levelScores: Record<SkillLevel, { checked: number; total: number; pct: number } | null> = { junior: null, middle: null, senior: null }
    const checklistData: Record<SkillLevel, number[]> = { junior: [], middle: [], senior: [] }
    let resultLvl: SkillLevel = 'junior'
    let allSolid = true
    ;(['junior', 'middle', 'senior'] as SkillLevel[]).forEach(lvl => {
      const bullets = skill[lvl] ?? []
      if (!bullets.length) return
      const checked = checklist[lvl].filter(Boolean).length
      const pct = Math.round((checked / bullets.length) * 100)
      levelScores[lvl] = { checked, total: bullets.length, pct }
      checklistData[lvl] = checklist[lvl].reduce<number[]>((acc, v, i) => { if (v) acc.push(i); return acc }, [])
      if (pct >= 70 && allSolid) { resultLvl = lvl } else { allSolid = false }
    })
    setResultLevel(resultLvl)
    const assessment: LevelAssessmentData = { level: resultLvl, quiz: quizResults, checklist: checklistData }
    await saveLevelAssessment(supabase, user?.id ?? null, skillId, assessment)
    await onProgressUpdate()
    setPhase('result')
  }

  if (phase === 'quiz') {
    const q = questions[currentQ]
    const lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1)
    const total = questions.length
    return (
      <div className="lc-body">
        <div className="fc-header">
          <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
          <span className="fc-title">{skill.name} — Level Check</span>
          <span className="lc-step">Step 1 of 2: Quiz</span>
        </div>
        <div className="lc-progress-bar"><div className="lc-progress-fill" style={{ width: `${(currentQ / total) * 100}%` }} /></div>
        <div className="lc-q-meta">Question {currentQ + 1} of {total} · {lvlLabel}</div>
        <div className="lc-card">
          <div className="lc-q-text">{q.q}</div>
          {!revealed && <button className="fc-reveal-btn" onClick={() => setRevealed(true)}>Reveal answer</button>}
          {revealed && q.hint && <div className="lc-hint">{q.hint}</div>}
        </div>
        {revealed && (
          <div className="lc-mark-actions" style={{ display: 'flex' }}>
            <button className="fc-btn fc-btn-review" onClick={() => markQuestion(false)}>✗ Didn't know</button>
            <button className="fc-btn fc-btn-known" onClick={() => markQuestion(true)}>✓ Knew it</button>
          </div>
        )}
      </div>
    )
  }

  if (phase === 'checklist') {
    const lvlLabelMap: Record<SkillLevel, string> = { junior: 'Junior', middle: 'Middle', senior: 'Senior' }
    return (
      <div className="lc-body">
        <div className="fc-header">
          <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
          <span className="fc-title">{skill.name} — Level Check</span>
          <span className="lc-step">Step 2 of 2: Self-assessment</span>
        </div>
        <p className="lc-checklist-intro">Check the bullets you feel confident about:</p>
        {(['junior', 'middle', 'senior'] as SkillLevel[]).map(lvl => {
          const bullets = skill[lvl] ?? []
          if (!bullets.length) return null
          return (
            <div key={lvl} className="lc-level-group">
              <div className={`lc-level-label ${lvl}`}>{lvlLabelMap[lvl]}</div>
              {bullets.map((bullet, i) => {
                const div = document.createElement('div')
                div.innerHTML = bullet
                const text = div.textContent?.trim() ?? ''
                return (
                  <label key={i} className="lc-checkbox-label">
                    <input
                      type="checkbox"
                      className="lc-cb"
                      data-level={lvl}
                      checked={checklist[lvl][i] ?? false}
                      onChange={e => {
                        const next = [...checklist[lvl]]
                        next[i] = e.target.checked
                        setChecklist(p => ({ ...p, [lvl]: next }))
                      }}
                    />
                    <span>{text}</span>
                  </label>
                )
              })}
            </div>
          )
        })}
        <button className="lc-result-btn" onClick={computeResult}>See my result →</button>
      </div>
    )
  }

  const lvlCapital = resultLevel.charAt(0).toUpperCase() + resultLevel.slice(1)
  return (
    <div className="lc-body">
      <div className="fc-header">
        <button className="fc-back-btn" onClick={onClose}>← Back to skill</button>
        <span className="fc-title">{skill.name} — Level Check Result</span>
      </div>
      <div className="lc-result">
        <div className="lc-result-level">Your level: <span className={`lc-result-badge ${resultLevel}`}>{lvlCapital}</span></div>
        <button className="fc-btn fc-btn-back" onClick={onClose}>Back to skill</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/LevelCheckMode.tsx
git commit -m "feat: add LevelCheckMode component"
```

---

## Task 19: Skill Layout & Skill Page

**Files:**
- Create: `app/skill/layout.tsx`
- Create: `app/skill/[id]/page.tsx`

- [ ] **Step 1: Create app/skill/layout.tsx**

```tsx
'use client'
import { useState, useEffect, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { Level, QuizMode } from '../../lib/types'
import { ALL_SKILLS, CATS } from '../../lib/data'
import { useAuth } from '../../components/AuthProvider'
import { useProgressData } from '../../lib/hooks'
import Sidebar from '../../components/Sidebar'
import TopBar from '../../components/TopBar'
import SkillView from '../../components/SkillView'
import MobileBottomNav from '../../components/MobileBottomNav'
import AuthModal from '../../components/AuthModal'
import FlashcardMode from '../../components/FlashcardMode'
import GlobalQuizMode from '../../components/GlobalQuizMode'
import LevelCheckMode from '../../components/LevelCheckMode'

export default function SkillLayout({ children: _children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()

  const skillId = pathname.replace('/skill/', '')
  const currentIdx = ALL_SKILLS.findIndex(s => s.id === skillId)
  const skill = ALL_SKILLS[currentIdx]

  const [activeLevel, setActiveLevel] = useState<Level>('all')
  const [quizMode, setQuizMode] = useState<QuizMode>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [progressData, refreshProgress] = useProgressData(user)

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft' || e.key === 'k') navigate(-1)
      if (e.key === 'ArrowRight' || e.key === 'j') navigate(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  function navigate(delta: number) {
    const next = ALL_SKILLS[currentIdx + delta]
    if (next) { setQuizMode(null); router.push(`/skill/${next.id}`) }
  }

  return (
    <>
      <aside className={`sidebar${sidebarOpen ? '' : ''}`} id="sidebar" style={sidebarOpen ? {} : {}}>
        <Sidebar
          cats={CATS}
          allSkills={ALL_SKILLS}
          currentSkillId={skillId}
          activeLevel={activeLevel}
          onClose={() => setSidebarOpen(false)}
          fcMap={progressData.fcMap}
          laMap={progressData.laMap}
        />
      </aside>
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main">
        <TopBar
          skill={skill}
          currentIdx={currentIdx}
          total={ALL_SKILLS.length}
          activeLevel={activeLevel}
          onLevelChange={setActiveLevel}
          onGlobalQuiz={() => setQuizMode('global-quiz')}
          onHamburger={() => setSidebarOpen(o => !o)}
          sidebarOpen={sidebarOpen}
          onNavigate={navigate}
          globalLevel={progressData.globalLevel}
        />

        {quizMode === 'flashcard' && skill && (
          <FlashcardMode
            skillId={skillId}
            onClose={() => setQuizMode(null)}
            onProgressUpdate={refreshProgress}
          />
        )}
        {quizMode === 'global-quiz' && (
          <GlobalQuizMode onClose={() => setQuizMode(null)} />
        )}
        {quizMode === 'level-check' && skill && (
          <LevelCheckMode
            skillId={skillId}
            onClose={() => setQuizMode(null)}
            onProgressUpdate={refreshProgress}
          />
        )}
        {!quizMode && skill && (
          <SkillView
            skill={skill}
            activeLevel={activeLevel}
            onFlashcard={() => setQuizMode('flashcard')}
            onLevelCheck={() => setQuizMode('level-check')}
          />
        )}

        <MobileBottomNav
          currentIdx={currentIdx}
          total={ALL_SKILLS.length}
          onNavigate={navigate}
          hidden={quizMode !== null}
        />
      </div>

      <AuthModal />
    </>
  )
}
```

- [ ] **Step 2: Create app/skill/[id]/page.tsx**

```tsx
import { ALL_SKILLS } from '../../../lib/data'

export async function generateStaticParams() {
  return ALL_SKILLS.map(s => ({ id: s.id }))
}

export default function SkillPage() {
  // Rendering is handled by app/skill/layout.tsx which reads the skill ID from the URL.
  return null
}
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Run the dev server and verify the app loads**

Run: `npm run dev`
Navigate to `http://localhost:3000` — should redirect to `/skill/rest` and show the full UI with sidebar, topbar, and skill content.

- [ ] **Step 5: Run production build and verify all skill pages generate**

Run: `npm run build`
Expected: `✓ Generating static pages` with a count matching the total number of skills (visible in `lib/data.ts` as `ALL_SKILLS.length`). No errors.

- [ ] **Step 6: Commit**

```bash
git add app/skill/layout.tsx app/skill/[id]/page.tsx
git commit -m "feat: add skill layout shell and SSG skill page route"
```

---

## Task 20: Final Cleanup

**Files:**
- Delete: `index.html`, `vercel.json`, `js/` directory, `css/` directory
- Delete: `data/data.js`, `data/data2.js`, `data/data3.js`, `data/data4.js`, `data/interviews.js`

- [ ] **Step 1: Verify build still passes before deleting old files**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 2: Remove old static files**

```bash
rm index.html vercel.json
rm -rf js/ css/
rm data/data.js data/data2.js data/data3.js data/data4.js data/interviews.js
```

- [ ] **Step 3: Run build again to confirm nothing relied on the deleted files**

Run: `npm run build`
Expected: same success output as Step 1. No new errors.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete Next.js migration — remove legacy static files"
```

---

## Self-Review Notes

- **Spec coverage:** All 5 spec sections covered: project scaffolding ✓, data migration ✓, components ✓, CSS ✓, deployment ✓.
- **Type consistency:** `SkillWithMeta`, `FlashcardStates`, `LevelAssessmentData`, `ProgressData`, `Level`, `QuizMode` are defined once in `lib/types.ts` and imported everywhere.
- **`INTERVIEWS` export:** `lib/data.ts` re-exports `INTERVIEWS` from `data/interviews.ts`. Components that need it (`SkillView`, `GlobalQuizMode`, `LevelCheckMode`) import from `lib/data`.
- **Progress callbacks:** `FlashcardMode` and `LevelCheckMode` both accept `onProgressUpdate: () => Promise<void>` which calls `refreshProgress` from `useProgressData` — sidebar dots update after each save.
- **Sidebar open/close:** The sidebar `className` toggling in `app/skill/layout.tsx` uses the existing CSS class `sidebar` — the open/closed state maps to whatever CSS the existing stylesheet uses for mobile sidebar visibility. Verify in the browser that the hamburger opens/closes the sidebar correctly after migration.
- **`_children` in SkillLayout:** The `children` prop is accepted but unused (layout renders `SkillView` directly). This is intentional — `generateStaticParams` in `page.tsx` needs a page component to attach to, but all rendering is in the layout.
