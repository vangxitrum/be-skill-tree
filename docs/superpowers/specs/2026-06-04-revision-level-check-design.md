# BE Skill Tree — Revision & Level Check Design

## Overview

Add two reader-facing study features to the existing static skill tree:

1. **Flashcard mode** — per-skill: each skill bullet becomes a flip card; reader marks known / needs review
2. **Level Check** — per-skill quiz (interview questions, self-marked) followed by a checklist confirmation; produces a Junior / Middle / Senior verdict for that skill
3. **Global Level Quiz** — 20 questions sampled across all skills and levels; produces an overall backend engineering level with a category breakdown

No build step added. Remains vanilla HTML/CSS/JS. Progress is persisted to Supabase for signed-in users and to localStorage for anonymous readers.

---

## Architecture

### Approach

Inline mode transformations. No new pages or routes. When a mode is active, the `#skill-view` content area is replaced with the mode UI. A "← Back" button restores the normal skill view. The global quiz replaces the main content area while the sidebar remains visible.

### Entry Points

| Feature | Entry point | Scope |
|---|---|---|
| Flashcard mode | "Flashcard" button in skill view header | Per-skill |
| Level Check | "Check my level" button near Interview Questions section | Per-skill |
| Global Quiz | "Take Level Quiz" button in topbar | All skills |

### New Files

| File | Purpose |
|---|---|
| `js/flashcard.js` | Flashcard render, flip, mark, session summary, progress save/load |
| `js/level-check.js` | Per-skill quiz + checklist + result render |
| `js/global-quiz.js` | Question sampling, global quiz render, result + category breakdown |
| `js/progress-store.js` | Unified read/write: Supabase when signed in, localStorage fallback |

### Modified Files

| File | Change |
|---|---|
| `js/app.js` | Add "Flashcard" and "Check my level" buttons in `renderSkill()`; add topbar "Take Level Quiz" button; wire entry points |
| `css/styles.css` | Flashcard card, quiz UI, result bars, level badge, sidebar indicators |
| `index.html` | Topbar button; `<script>` tags for new JS files |

---

## Feature 1: Flashcard Mode

### Card Source

Each bullet from `skill.junior`, `skill.middle`, `skill.senior` becomes one card. Cards are ordered junior → middle → senior.

- **Front:** The `<strong>` text extracted from the bullet (the concept/term)
- **Back:** Full bullet HTML (concept + explanation)
- **Label:** Level (Junior / Middle / Senior) shown below the card

### UI Flow

```
[← Back to skill]   REST API Design — Flashcards  (12 cards)

  ┌─────────────────────────────────────────────┐
  │                                             │
  │   HTTP method = the action,                 │
  │   URL = the resource                        │
  │                                             │
  │              [ Reveal ]                     │
  │                                             │
  └─────────────────────────────────────────────┘
       Card 3 of 12 · Junior

  [ ✗ Need review ]              [ ✓ Know it ]
```

After "Reveal" — card flips to show full explanation. Reader marks it, next card appears automatically.

### Session Summary

```
  REST API Design — Done
  ✓ 8 known      ✗ 4 need review

  [ Review missed cards ]     [ Back to skill ]
```

"Review missed cards" starts a new session with only the `review`-marked cards.

### Progress Persistence

- **Supabase** (signed-in): `flashcard_progress` table — `(skill_id, uid, card_states jsonb, updated_at)`
  - `card_states`: `{ known: [0, 2, 4], review: [1, 3] }` (card indices within the skill's ordered bullet array)
- **Anonymous**: `localStorage['fc_{skillId}']` — same JSON structure
- **Sidebar indicator:** Small progress label next to skill name when progress exists (e.g. `8/12 ✓`)

---

## Feature 2: Per-Skill Level Check

Two-step flow. Entry: "Check my level" button near the Interview Questions section.

### Step 1 — Quiz

Interview questions from `INTERVIEWS[skill.id]` presented one at a time, ordered junior → middle → senior.

```
[← Back to skill]   REST API Design — Level Check   Step 1 of 2: Quiz

  Question 3 of 9  ·  Junior

  ┌─────────────────────────────────────────────┐
  │  What HTTP status code should a successful  │
  │  POST that creates a resource return?        │
  │                                             │
  │              [ Reveal answer ]              │
  │                                             │
  └─────────────────────────────────────────────┘

  [ ✗ Didn't know ]            [ ✓ Knew it ]
```

If a skill has no interview questions for a level, that level is skipped in the quiz.

### Step 2 — Checklist

Skill bullets grouped by level. Pre-filled: bullets at a level where the reader scored ≥70% on the quiz questions are pre-checked. If no quiz questions exist for a level, that level's bullets start unchecked. Reader adjusts freely.

```
  Step 2 of 2: Self-assessment

  Check the bullets you feel confident about:

  Junior  ──────────────────────────────────────
  ☑  HTTP method = the action, URL = the resource
  ☑  Status codes carry meaning — use them precisely
  ☐  Return a consistent error shape on every failure

  Middle  ──────────────────────────────────────
  ☐  Version from day one
  ☐  Cursor pagination, not offset
  ...

  [ See my result → ]
```

### Result Algorithm

- Compute % of checked bullets per level
- A level is "solid" if ≥70% of its bullets are checked AND all lower levels are also solid
- Result = highest solid level; if no level reaches 70%, result = "Junior (developing)"

```
  Your level for REST API Design: Middle
  ──────────────────────────────────────
  Junior   ████████████  100%  ✓ solid
  Middle   █████████░░░   75%  ✓ solid
  Senior   ████░░░░░░░░   33%  developing

  [ Retake ]        [ Back to skill ]
```

### Sidebar Badge

Color-coded dot next to skill name after assessment:
- Blue = Junior, Amber = Middle, Green = Senior

### Persistence

- **Supabase**: `level_assessment (skill_id, uid, level text, quiz_data jsonb, checklist_data jsonb, assessed_at)`
  - Primary key: `(skill_id, uid)`
- **Anonymous**: `localStorage['la_{skillId}']` — `{ level: 'middle', quiz: {...}, checklist: {...} }`

---

## Feature 3: Global Level Quiz

### Entry Point

"Take Level Quiz" button in topbar. Replaces main content area; sidebar stays visible.

### Question Sampling

20 questions drawn randomly from `INTERVIEWS` across all skills:
- 8 Junior questions (from random skills)
- 8 Middle questions
- 4 Senior questions

Skills with no interview data for a level are skipped in sampling.

### Flow

Same self-mark pattern as per-skill quiz — one question at a time, reveal answer, mark known/unknown. Progress bar at top shows `Q 5 / 20`.

### Result

```
  Your Backend Engineering Level: Middle
  ──────────────────────────────────────
  Junior   ████████████  88%  ✓ solid
  Middle   ████████░░░░  62%  ✓ solid
  Senior   ███░░░░░░░░░  28%  developing

  Breakdown by category:
  API Design    ●●●○  Middle
  Auth          ●●●●  Senior
  Databases     ●●○○  Junior
  Caching       ●●●○  Middle
  ...

  [ Retake ]    [ Study weak areas ]
```

"Study weak areas" navigates to the first skill in the lowest-scoring category (ties broken by category order in the data).

### Level Badge in Topbar

When a global result exists and the reader is signed in, a level badge appears in the topbar user area:
```
◉ Tuan · Middle   Sign out
```

For anonymous readers the badge appears from localStorage.

### Persistence

- **Supabase**: `global_level_assessment (uid primary key, level text, score_data jsonb, assessed_at)`
- **Anonymous**: `localStorage['global_level']` — `{ level: 'middle', scores: {...} }`

---

## Data Model (Supabase)

### `flashcard_progress`

```sql
CREATE TABLE flashcard_progress (
  skill_id    TEXT        NOT NULL,
  uid         UUID        NOT NULL REFERENCES auth.users(id),
  card_states JSONB       NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);
```

### `level_assessment`

```sql
CREATE TABLE level_assessment (
  skill_id       TEXT        NOT NULL,
  uid            UUID        NOT NULL REFERENCES auth.users(id),
  level          TEXT        NOT NULL,
  quiz_data      JSONB       NOT NULL DEFAULT '{}',
  checklist_data JSONB       NOT NULL DEFAULT '{}',
  assessed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);
```

### `global_level_assessment`

```sql
CREATE TABLE global_level_assessment (
  uid         UUID        PRIMARY KEY REFERENCES auth.users(id),
  level       TEXT        NOT NULL,
  score_data  JSONB       NOT NULL DEFAULT '{}',
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### Row-Level Security

```sql
-- flashcard_progress
ALTER TABLE flashcard_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own flashcard progress"
  ON flashcard_progress FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);

-- level_assessment
ALTER TABLE level_assessment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own level assessments"
  ON level_assessment FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);

-- global_level_assessment
ALTER TABLE global_level_assessment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own global level"
  ON global_level_assessment FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);
```

---

## Progress Store API (`js/progress-store.js`)

```js
// Flashcard
saveFlashcardProgress(skillId, cardStates)   // { known: [], review: [] }
loadFlashcardProgress(skillId)               // returns cardStates or null

// Per-skill level
saveLevelAssessment(skillId, level, quizData, checklistData)
loadLevelAssessment(skillId)                 // returns { level, quizData, checklistData } or null

// Global level
saveGlobalLevel(level, scoreData)
loadGlobalLevel()                            // returns { level, scoreData } or null
```

Each function writes to Supabase when `currentUser` is set, otherwise to localStorage. On sign-in, localStorage data is migrated to Supabase (best-effort).

---

## Out of Scope

- Spaced repetition scheduling (schedule future review dates)
- Sharing assessment results with others
- Leaderboards or public level profiles
- Instructor/admin view of reader progress
- Editing or deleting a saved assessment (retake overwrites)
- Mobile-specific gesture navigation for flashcards (swipe left/right)
