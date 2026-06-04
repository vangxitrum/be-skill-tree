# Mobile Layout — Design Spec

**Date:** 2026-06-04  
**Scope:** Responsive mobile layout for BE Skill Tree (≤640px breakpoint)

---

## Problem

At ≤640px the sidebar CSS hides via `transform: translateX(-100%)` and `.sidebar.open` is defined, but no hamburger button exists to trigger it — the sidebar is permanently inaccessible on mobile. The topbar also has seven elements (breadcrumb, quiz button, auth, counter, hint, prev, next) that overflow and become unusable on a phone screen.

---

## Design

### Breakpoint

All changes apply at `max-width: 640px`. No changes to tablet (641–900px) or desktop.

### Topbar (mobile)

Replace the dense single-row topbar with a three-element row:

| Position | Element |
|---|---|
| Left | Hamburger button `☰` — calls `toggleSidebar()` |
| Center | Breadcrumb (`Category › Skill`), truncated with ellipsis |
| Right | Auth widget (avatar or "Sign in" button, compact) |

Hidden on mobile: quiz button, "← → navigate" hint, counter, Prev/Next buttons.

### Sidebar overlay

- Slides in from the left on hamburger tap (existing `.sidebar.open` CSS handles the transform).
- A dark semi-transparent backdrop `div.sidebar-backdrop` covers the main content while the sidebar is open.
- Tapping the backdrop or the `×` close button inside the sidebar header closes the sidebar.
- A close `×` button is added to `.sb-brand` (appears only on mobile via CSS).

### Sticky bottom nav bar

A new `div.mobile-bottom-nav` element, fixed to the viewport bottom at mobile only:

```
[ ← Prev ]   [ 12 / 84 ]   [ Next → ]
```

- `← Prev` and `Next →` call the existing `navigate(-1)` / `navigate(1)` functions.
- Counter mirrors the existing `#tb-counter` value.
- Hidden at ≥641px via `display: none`.
- `skill-view` bottom padding increased from `60px` to `84px` on mobile so content clears the bar.

### Quiz button on mobile

Hidden from the topbar on mobile. Remains accessible in `.sv-actions` (the action buttons row rendered in the skill view body by `app.js`).

### No swipe gestures

Not in scope — the bottom nav handles all navigation on mobile.

---

## Files Changed

| File | Change |
|---|---|
| `index.html` | Add `div.sidebar-backdrop`, `div.mobile-bottom-nav`, hamburger button in topbar, `×` close in `.sb-brand` |
| `css/styles.css` | Mobile topbar rules, sidebar backdrop, bottom nav bar, hide/show rules at ≤640px |
| `js/app.js` | `toggleSidebar()`, backdrop click handler, `updateBottomNav()` called from `updateTopbar()` |

---

## Out of Scope

- Swipe-to-open sidebar
- Swipe left/right to navigate skills
- Touch-optimized flashcard/quiz UI (separate feature)
- Tablet-specific layout changes
