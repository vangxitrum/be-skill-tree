# Mobile Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make BE Skill Tree usable on mobile (≤640px) by adding a sidebar toggle, overlay backdrop, and sticky bottom navigation bar.

**Architecture:** Pure HTML/CSS/JS — no build step. Add new DOM elements to `index.html`, toggle behaviour in `js/app.js`, and all mobile-specific rules in a new `@media(max-width:640px)` block at the bottom of `css/styles.css`. Existing sidebar CSS (`.sidebar.open`) already handles the transform; we just need the button and JS to drive it.

**Tech Stack:** Vanilla HTML5, CSS custom properties, vanilla JS (ES6)

---

## File Map

| File | What changes |
|---|---|
| `index.html` | Add hamburger btn, sidebar `×` close btn, `.sidebar-backdrop`, `.mobile-bottom-nav` |
| `js/app.js` | Add `toggleSidebar()`, `closeSidebar()`; update `updateTopbar()` + `goTo()` |
| `css/styles.css` | Hamburger, backdrop, close btn, mobile topbar hide/show, bottom nav bar |

---

### Task 1: Add new HTML elements

**Files:**
- Modify: `index.html`

- [ ] **Add hamburger button to the topbar**

  In `index.html`, inside `<div class="topbar">`, add this as the **first child** (before `<div class="topbar-bread">`):

  ```html
  <button class="topbar-hamburger" onclick="toggleSidebar()" aria-label="Open menu">
    <span></span><span></span><span></span>
  </button>
  ```

- [ ] **Add close button inside the sidebar brand**

  In `index.html`, inside `<div class="sb-brand">`, append before the closing `</div>`:

  ```html
  <button class="sb-close-btn" onclick="closeSidebar()" aria-label="Close menu">×</button>
  ```

- [ ] **Add sidebar backdrop**

  In `index.html`, immediately after the closing `</aside>` tag and before `<div class="main">`:

  ```html
  <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="closeSidebar()"></div>
  ```

- [ ] **Add mobile bottom nav**

  In `index.html`, after the closing `</div>` of `<div class="main">` and before the first `<script>` tag:

  ```html
  <div class="mobile-bottom-nav" id="mobile-bottom-nav">
    <button class="mb-nav-btn" id="mb-prev" onclick="navigate(-1)">← Prev</button>
    <span class="mb-counter" id="mb-counter">1 / 1</span>
    <button class="mb-nav-btn mb-nav-next" id="mb-next" onclick="navigate(1)">Next →</button>
  </div>
  ```

- [ ] **Verify HTML structure in browser**

  Open `index.html` in browser. In DevTools → Elements, confirm:
  - `button.topbar-hamburger` is first child of `.topbar`
  - `button.sb-close-btn` is last child of `.sb-brand`
  - `div#sidebar-backdrop` exists between `</aside>` and `<div class="main">`
  - `div#mobile-bottom-nav` exists after `</div>` (closing `.main`)

- [ ] **Commit**

  ```bash
  git add index.html
  git commit -m "feat: add mobile HTML elements — hamburger, backdrop, bottom nav"
  ```

---

### Task 2: Sidebar toggle JS

**Files:**
- Modify: `js/app.js:53-60` (the `goTo` function)

- [ ] **Add `toggleSidebar` and `closeSidebar` to app.js**

  Append at the end of `js/app.js`, before the closing of the file:

  ```js
  function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const open = sidebar.classList.toggle('open');
    backdrop.classList.toggle('visible', open);
    document.body.classList.toggle('sidebar-open', open);
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('visible');
    document.body.classList.remove('sidebar-open');
  }
  ```

- [ ] **Close sidebar on skill navigate**

  In `js/app.js`, update the `goTo` function (currently lines 53-60) to call `closeSidebar()`:

  ```js
  function goTo(idx) {
    if (idx < 0 || idx >= ALL_SKILLS.length) return;
    currentIdx = idx;
    closeSidebar();
    renderSkill();
    updateSidebar();
    updateTopbar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  ```

- [ ] **Verify sidebar toggle works**

  Open `index.html` in browser. In DevTools, set viewport to 375px wide.
  - Click the hamburger button → `sidebar` gains `.open` class, `sidebar-backdrop` gains `.visible`
  - Click a skill in the sidebar → sidebar closes (`.open` removed)
  - Click the backdrop → sidebar closes
  - No console errors

- [ ] **Commit**

  ```bash
  git add js/app.js
  git commit -m "feat: add toggleSidebar/closeSidebar and close on navigate"
  ```

---

### Task 3: Bottom nav sync JS

**Files:**
- Modify: `js/app.js:75-82` (the `updateTopbar` function)

- [ ] **Update `updateTopbar` to sync bottom nav**

  In `js/app.js`, replace the existing `updateTopbar` function with:

  ```js
  function updateTopbar() {
    const skill = ALL_SKILLS[currentIdx];
    document.getElementById('tb-cat').textContent = skill.catTitle;
    document.getElementById('tb-skill').textContent = skill.name;
    document.getElementById('tb-counter').textContent = `${currentIdx + 1} / ${ALL_SKILLS.length}`;
    document.getElementById('tb-prev').disabled = currentIdx === 0;
    document.getElementById('tb-next').disabled = currentIdx === ALL_SKILLS.length - 1;
    document.getElementById('mb-counter').textContent = `${currentIdx + 1} / ${ALL_SKILLS.length}`;
    document.getElementById('mb-prev').disabled = currentIdx === 0;
    document.getElementById('mb-next').disabled = currentIdx === ALL_SKILLS.length - 1;
  }
  ```

- [ ] **Verify counter and disabled states update**

  In browser at 375px viewport:
  - Navigate to the first skill → `mb-prev` is disabled (faded), counter shows `1 / N`
  - Navigate forward → counter increments, `mb-prev` becomes active
  - Navigate to the last skill → `mb-next` is disabled

- [ ] **Commit**

  ```bash
  git add js/app.js
  git commit -m "feat: sync mobile bottom nav counter and button states"
  ```

---

### Task 4: CSS — hamburger, backdrop, close button

**Files:**
- Modify: `css/styles.css` (append new rules)

- [ ] **Add hamburger button styles**

  Append to `css/styles.css`:

  ```css
  /* ── Mobile hamburger ───────────────────────────────── */
  .topbar-hamburger {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    flex-direction: column;
    gap: 4px;
    flex-shrink: 0;
  }
  .topbar-hamburger span {
    display: block;
    width: 18px;
    height: 1.5px;
    background: var(--ink);
    border-radius: 1px;
  }
  ```

- [ ] **Add sidebar close button styles**

  Append to `css/styles.css`:

  ```css
  /* ── Sidebar close (mobile only) ───────────────────── */
  .sb-close-btn {
    display: none;
    background: none;
    border: none;
    color: var(--on-dark-soft);
    font-size: 20px;
    cursor: pointer;
    margin-left: auto;
    padding: 2px 6px;
    line-height: 1;
  }
  .sb-close-btn:hover { color: var(--on-dark); }
  ```

- [ ] **Add backdrop styles**

  Append to `css/styles.css`:

  ```css
  /* ── Sidebar backdrop (mobile only) ────────────────── */
  .sidebar-backdrop {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 99;
    background: rgba(20,20,19,.5);
  }
  ```

- [ ] **Add mobile bottom nav base styles**

  Append to `css/styles.css`:

  ```css
  /* ── Mobile bottom nav ──────────────────────────────── */
  .mobile-bottom-nav { display: none; }
  .mb-nav-btn {
    flex: 1;
    padding: 9px 0;
    border: 1px solid var(--hairline);
    border-radius: 6px;
    background: transparent;
    font-family: var(--sans);
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
    cursor: pointer;
    transition: background .15s, color .15s;
  }
  .mb-nav-btn:hover:not(:disabled) { background: var(--surface-card); color: var(--ink); }
  .mb-nav-btn:disabled { opacity: .3; cursor: not-allowed; }
  .mb-nav-next { background: var(--primary); color: #fff; border-color: var(--primary); }
  .mb-nav-next:hover:not(:disabled) { background: var(--primary-active); border-color: var(--primary-active); color: #fff; }
  .mb-counter {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
    white-space: nowrap;
  }
  ```

- [ ] **Verify on desktop**

  At full desktop width: hamburger is invisible, bottom nav is invisible, backdrop is invisible. No layout regressions.

- [ ] **Commit**

  ```bash
  git add css/styles.css
  git commit -m "feat: add base CSS for hamburger, backdrop, close btn, and bottom nav"
  ```

---

### Task 5: CSS — mobile topbar rules

**Files:**
- Modify: `css/styles.css` — extend existing `@media(max-width:640px)` block

- [ ] **Replace the existing `@media(max-width:640px)` block**

  Find the existing block (currently at the bottom of `css/styles.css`):

  ```css
  @media(max-width:640px){
    .sidebar{transform:translateX(-100%);transition:transform .3s}
    .sidebar.open{transform:translateX(0)}
    .main{margin-left:0}
    .skill-view{padding:24px 20px 60px}
  }
  ```

  Replace it with:

  ```css
  @media(max-width:640px){
    /* Sidebar overlay */
    .sidebar{transform:translateX(-100%);transition:transform .3s}
    .sidebar.open{transform:translateX(0)}
    .sb-close-btn{display:block}
    .sidebar-backdrop.visible{display:block}
    body.sidebar-open{overflow:hidden}

    /* Main layout */
    .main{margin-left:0}
    .skill-view{padding:20px 16px 84px}

    /* Topbar */
    .topbar{padding:0 16px}
    .topbar-hamburger{display:flex}
    .topbar-bread{flex:1;min-width:0;overflow:hidden}
    .topbar-cat,.topbar-skill{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px}
    .topbar-quiz-btn,.topbar-hint,#tb-counter,#tb-prev,#tb-next{display:none!important}
    .topbar-right{gap:8px}
  }
  ```

- [ ] **Verify mobile topbar**

  At 375px viewport:
  - Hamburger is visible (left side of topbar)
  - Breadcrumb shows category › skill, truncates if long
  - Auth widget (avatar or Sign in) shows on the right
  - Quiz button, hint text, counter, Prev/Next are all hidden from topbar

- [ ] **Commit**

  ```bash
  git add css/styles.css
  git commit -m "feat: mobile topbar CSS — show hamburger, hide dense desktop elements"
  ```

---

### Task 6: CSS — mobile bottom nav bar

**Files:**
- Modify: `css/styles.css` — extend the `@media(max-width:640px)` block from Task 5

- [ ] **Add bottom nav display rules to the mobile media query**

  Inside the `@media(max-width:640px)` block (just before the closing `}`), append:

  ```css
    /* Bottom nav */
    .mobile-bottom-nav{
      display:flex;
      position:fixed;
      bottom:0;left:0;right:0;
      z-index:50;
      background:var(--canvas);
      border-top:1px solid var(--hairline);
      padding:8px 16px;
      align-items:center;
      gap:12px;
    }
  ```

- [ ] **Verify bottom nav on mobile**

  At 375px viewport:
  - Bottom nav bar is fixed at the bottom of the screen
  - `← Prev` button on left, counter in center, `Next →` in coral on right
  - Scrolling the skill content does not scroll the bottom bar away
  - At desktop width: bottom nav is invisible

- [ ] **Verify bottom padding clears the bar**

  Scroll to the very bottom of a long skill page at 375px. The last element (Discussion section / comments) is fully visible above the bottom nav bar with ~20px breathing room.

- [ ] **Final smoke test**

  At 375px viewport, run through the full flow:
  1. Page loads → sidebar hidden, bottom nav visible, topbar shows hamburger
  2. Tap hamburger → sidebar slides in, backdrop appears
  3. Tap a skill in sidebar → sidebar closes, skill loads, counter updates
  4. Tap backdrop → sidebar closes
  5. Tap `Next →` in bottom bar → advances to next skill, counter updates
  6. Tap `← Prev` in bottom bar → goes back, first skill disables Prev
  7. Resize to desktop → sidebar visible, bottom nav hidden, topbar has full elements

- [ ] **Commit**

  ```bash
  git add css/styles.css
  git commit -m "feat: mobile sticky bottom nav bar"
  ```
