# BE Skill Tree — Restructure + Search Bar Design

## Overview

Reorganize the source code into a clean folder structure, make a targeted DESIGN.md fidelity pass, add a skill-name search bar to the sidebar, and configure for Netlify/Vercel static hosting.

No build tools. No new dependencies. Stays drag-and-drop deployable.

---

## File Structure

```
be-skills/
├── index.html          ← shell only: meta, font links, <link> and <script> tags
├── css/
│   └── styles.css      ← all CSS extracted from index.html <style> block
├── js/
│   └── app.js          ← moved from root, search logic added here
├── data/
│   ├── data.js
│   ├── data2.js
│   ├── data3.js
│   └── data4.js
├── DESIGN.md
└── vercel.json         ← minimal static site config
```

`index.html` becomes a thin shell — no embedded styles, script tags updated to new paths.

---

## DESIGN.md Fidelity Pass

Targeted corrections only. Colors and fonts are already correct.

| Element | Current | Target |
|---|---|---|
| Topbar height | 52px | 64px |
| Skill title (`sv-title`) | 52px / -1.2px tracking | 48px / -1px tracking (`display-lg`) |
| Topbar font size | 13px | 14px weight 500 (`nav-link`) |
| Filter buttons | 11px uppercase | 12px / 1.5px tracking (`caption-uppercase`) |
| Sidebar skill name | 12px | 14px (`body-sm`) |
| Skill view bottom padding | 80px | 96px (`spacing.section`) |
| Content card internal padding | mixed 16–32px | 32px (`spacing.xl`) consistently |
| Search input focus ring | absent | 3px coral-at-15%-alpha outer ring |

---

## Search Bar

**Placement:** Sidebar, between the brand header and the level filter buttons.

**Styling:**
- Background: `{surface-dark-elevated}` (#252320)
- Text: `{on-dark}` (#faf9f5)
- Placeholder: `{on-dark-soft}` (#a09d96)
- Border: 1px `#2a2825` (dark hairline), 8px radius (`rounded.md`)
- Focus: coral (`#cc785c`) border + 3px `rgba(204,120,92,0.15)` outer ring

**Behavior:**
- Filters sidebar skill list live on input (case-insensitive skill name match)
- When search is active: all category sections uncollapse so matches are visible
- Non-matching skills are dimmed (`.dimmed` class, already used by level filter)
- No results: shows "No skills found" message inside `.sb-nav`
- Clear button (×) appears when input is non-empty
- Escape key clears the search and returns to normal state
- Keyboard `←` `→` navigation is disabled while search input is focused (already guarded in `app.js` by `e.target.tagName === 'INPUT'` check)

**Interaction with level filter:** Search and level filter compose — both apply simultaneously. A skill must match the name query AND the active level to be visible.

---

## Hosting

**Platform:** Netlify or Vercel (static site, zero-config).

**vercel.json:**
```json
{}
```
(Empty config is sufficient — Vercel auto-detects a static site with `index.html` at root.)

**Deploy steps:**
1. Push to a GitHub/GitLab repo (or use Vercel/Netlify CLI)
2. Connect repo in Vercel/Netlify dashboard → deploy
3. Every push to `main` auto-deploys

No build command. Output directory is the repo root.

---

## Out of Scope

- TypeScript, bundlers, or any build step
- Searching inside skill descriptions or bullet points (name-only per spec)
- Any new data or skill content changes
- Mobile hamburger menu (pre-existing, untouched)
