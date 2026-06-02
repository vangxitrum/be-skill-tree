# BE Skill Tree — Restructure + Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize source files into `css/`, `js/`, `data/` folders, apply DESIGN.md fidelity fixes, add a live skill-name search bar to the sidebar, and add Vercel deploy config.

**Architecture:** Pure static HTML/CSS/JS — no build step, no framework. CSS extracted to `css/styles.css`. JS moved to `js/app.js` with search logic appended. Data files moved to `data/`. `index.html` becomes a thin shell linking to these files.

**Tech Stack:** Vanilla HTML, CSS custom properties, vanilla JS (ES5-compatible)

---

## File Map

| Action | File |
|--------|------|
| Create | `css/styles.css` |
| Create | `js/app.js` |
| Create | `data/data.js` |
| Create | `data/data2.js` |
| Create | `data/data3.js` |
| Create | `data/data4.js` |
| Create | `vercel.json` |
| Modify | `index.html` |
| Delete | `app.js` (root) |
| Delete | `data.js` (root) |
| Delete | `data2.js` (root) |
| Delete | `data3.js` (root) |
| Delete | `data4.js` (root) |

---

## Task 1: Move data files

**Files:**
- Create: `data/data.js`
- Create: `data/data2.js`
- Create: `data/data3.js`
- Create: `data/data4.js`

- [ ] **Step 1: Copy data files to `data/` folder**

```bash
mkdir -p data
cp data.js data/data.js
cp data2.js data/data2.js
cp data3.js data/data3.js
cp data4.js data/data4.js
```

- [ ] **Step 2: Verify copies exist and are identical to originals**

```bash
diff data.js data/data.js && echo "OK"
diff data2.js data/data2.js && echo "OK"
diff data3.js data/data3.js && echo "OK"
diff data4.js data/data4.js && echo "OK"
```

Expected output: `OK` four times.

---

## Task 2: Create `css/styles.css`

Extract all CSS from `index.html` `<style>` block into `css/styles.css`, applying the DESIGN.md fidelity fixes listed below.

**Files:**
- Create: `css/styles.css`

**DESIGN.md changes applied in this file:**
- Topbar `height`: 52px → **64px**
- `.sv-title` `font-size`: 52px → **48px**; `letter-spacing`: -1.2px → **-1px**
- `.topbar-bread` `font-size`: 13px → **14px**; add `font-weight: 500`
- `.sb-filter-btn` `font-size`: 11px → **12px**; `letter-spacing`: .5px → **1.5px**
- `.sb-skill-name` `font-size`: 12px → **14px**
- `.skill-view` bottom padding: 80px → **96px**
- `.ls-body` `padding`: 20px → **32px** (spacing.xl)
- Search input styles added (new)

- [ ] **Step 1: Create `css/` directory and write `css/styles.css`**

```bash
mkdir -p css
```

Write `css/styles.css` with the following content (this is the full extracted + patched CSS):

```css
:root {
  --canvas:#faf9f5; --surface-soft:#f5f0e8; --surface-card:#efe9de;
  --surface-cream:#e8e0d2; --dark:#181715; --dark-el:#252320; --dark-s:#1f1e1b;
  --hairline:#e6dfd8; --primary:#cc785c; --primary-active:#a9583e;
  --amber:#e8a55a; --teal:#5db8a6;
  --ink:#141413; --body:#3d3d3a; --muted:#6c6a64; --muted-soft:#8e8b82;
  --on-dark:#faf9f5; --on-dark-soft:#a09d96;
  --green:#5db872; --warning:#d4a017;
  --serif:'Cormorant Garamond',Garamond,serif;
  --sans:'Inter',-apple-system,sans-serif;
  --mono:'JetBrains Mono','Fira Code',monospace;
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--canvas);color:var(--body);font-family:var(--sans);font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased;display:flex;min-height:100vh}

/* ── Sidebar ── */
.sidebar{position:fixed;top:0;left:0;width:300px;height:100vh;background:var(--dark);display:flex;flex-direction:column;z-index:100;overflow:hidden}
.sb-brand{display:flex;align-items:center;gap:8px;padding:18px 20px;border-bottom:1px solid #2a2825;flex-shrink:0}
.sb-brand svg{flex-shrink:0}
.sb-brand-text{font-size:14px;font-weight:500;color:var(--on-dark);letter-spacing:0}
.sb-brand-accent{color:var(--primary)}

/* Search */
.sb-search{padding:10px 16px;border-bottom:1px solid #2a2825;flex-shrink:0;position:relative;display:flex;align-items:center}
.sb-search-input{width:100%;background:var(--dark-el);color:var(--on-dark);border:1px solid #2a2825;border-radius:8px;padding:7px 28px 7px 10px;font-family:var(--sans);font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}
.sb-search-input::placeholder{color:var(--on-dark-soft)}
.sb-search-input:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(204,120,92,.15)}
.sb-search-clear{position:absolute;right:24px;background:none;border:none;color:var(--on-dark-soft);cursor:pointer;font-size:16px;display:none;line-height:1;padding:2px 4px}
.sb-search-clear.visible{display:block}

.sb-filter{padding:12px 16px;border-bottom:1px solid #2a2825;display:flex;gap:4px;flex-shrink:0}
.sb-filter-btn{flex:1;padding:5px 0;border:none;border-radius:6px;font-size:12px;font-weight:500;cursor:pointer;background:transparent;color:var(--on-dark-soft);font-family:var(--sans);transition:background .15s,color .15s;text-transform:uppercase;letter-spacing:1.5px}
.sb-filter-btn:hover{background:#2a2825;color:var(--on-dark)}
.sb-filter-btn.active{color:var(--on-dark)}
.sb-filter-btn[data-level="all"].active{background:#2a2825}
.sb-filter-btn[data-level="junior"].active{background:rgba(93,184,114,.2);color:#5db872}
.sb-filter-btn[data-level="middle"].active{background:rgba(232,165,90,.2);color:var(--amber)}
.sb-filter-btn[data-level="senior"].active{background:rgba(204,120,92,.2);color:var(--primary)}
.sb-nav{overflow-y:auto;flex:1;padding:8px 0 24px}
.sb-nav::-webkit-scrollbar{width:4px}
.sb-nav::-webkit-scrollbar-track{background:transparent}
.sb-nav::-webkit-scrollbar-thumb{background:#333;border-radius:2px}
.sb-cat-header{display:flex;align-items:center;gap:8px;padding:8px 16px 6px;cursor:pointer;user-select:none}
.sb-cat-num{font-family:var(--mono);font-size:10px;color:#444;min-width:18px}
.sb-cat-icon{font-size:13px;line-height:1}
.sb-cat-name{font-size:12px;font-weight:500;color:var(--on-dark-soft);text-transform:uppercase;letter-spacing:.8px;flex:1}
.sb-cat-count{font-family:var(--mono);font-size:10px;color:#444}
.sb-cat-chevron{width:12px;height:12px;color:#444;transition:transform .2s;flex-shrink:0}
.sb-cat.closed .sb-cat-chevron{transform:rotate(-90deg)}
.sb-cat.closed .sb-skills{display:none}
.sb-skills{padding:2px 0 8px 0}
.sb-skill{display:flex;align-items:center;gap:0;padding:5px 16px 5px 36px;cursor:pointer;position:relative;transition:background .1s}
.sb-skill:hover{background:#222}
.sb-skill.active{background:#1e1c1a}
.sb-skill.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--primary);border-radius:0 2px 2px 0}
.sb-skill-tree{font-size:11px;color:#333;margin-right:6px;font-family:var(--mono);flex-shrink:0}
.sb-skill-name{font-size:14px;color:var(--on-dark-soft);line-height:1.4;transition:color .1s}
.sb-skill.active .sb-skill-name{color:var(--primary)}
.sb-skill.dimmed .sb-skill-name{color:#333}
.sb-skill.dimmed{pointer-events:none}

/* ── Main ── */
.main{margin-left:300px;flex:1;display:flex;flex-direction:column;min-height:100vh}

/* Topbar */
.topbar{position:sticky;top:0;z-index:50;background:var(--canvas);border-bottom:1px solid var(--hairline);height:64px;display:flex;align-items:center;padding:0 40px;gap:16px}
.topbar-bread{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;color:var(--muted)}
.topbar-cat{color:var(--muted)}
.topbar-sep{color:var(--hairline)}
.topbar-skill{color:var(--body);font-weight:500}
.topbar-right{margin-left:auto;display:flex;align-items:center;gap:16px}
.topbar-counter{font-family:var(--mono);font-size:12px;color:var(--muted)}
.topbar-hint{font-size:11px;color:var(--muted-soft);background:var(--surface-card);padding:2px 8px;border-radius:4px}
.topbar-nav-btn{display:flex;align-items:center;gap:4px;padding:5px 12px;border:1px solid var(--hairline);border-radius:6px;background:transparent;cursor:pointer;font-size:12px;font-weight:500;color:var(--muted);font-family:var(--sans);transition:background .15s,color .15s}
.topbar-nav-btn:hover:not(:disabled){background:var(--surface-card);color:var(--ink)}
.topbar-nav-btn:disabled{opacity:.3;cursor:not-allowed}

/* Skill view */
.skill-view{flex:1;padding:48px 60px 96px;max-width:900px}
.sv-eyebrow{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
.sv-dot{width:5px;height:5px;background:var(--primary);border-radius:50%}
.sv-title{font-family:var(--serif);font-size:48px;font-weight:400;line-height:1.05;letter-spacing:-1px;color:var(--ink);margin-bottom:16px}
.sv-desc{font-size:16px;color:var(--body);max-width:640px;line-height:1.65;margin-bottom:40px}
.sv-intro{font-size:14px;color:var(--muted);max-width:640px;line-height:1.65;margin-top:-24px;margin-bottom:36px;padding:16px;background:var(--surface-soft);border-left:3px solid var(--hairline);border-radius:0 6px 6px 0}

/* Level sections */
.sv-levels{display:flex;flex-direction:column;gap:16px;margin-bottom:48px}
.level-section{border-radius:12px;overflow:hidden;border:1px solid var(--hairline)}
.ls-header{display:flex;align-items:center;gap:12px;padding:14px 20px;cursor:pointer;user-select:none;background:var(--surface-card)}
.ls-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.ls-header.junior .ls-dot{background:var(--green)}
.ls-header.middle .ls-dot{background:var(--amber)}
.ls-header.senior .ls-dot{background:var(--primary)}
.ls-label{font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase}
.ls-header.junior .ls-label{color:#2d7a43}
.ls-header.middle .ls-label{color:#8a5a10}
.ls-header.senior .ls-label{color:var(--primary-active)}
.ls-sublabel{font-size:12px;color:var(--muted)}
.ls-count{margin-left:auto;font-family:var(--mono);font-size:11px;color:var(--muted-soft)}
.ls-chevron{width:14px;height:14px;color:var(--muted);transition:transform .2s}
.level-section.collapsed .ls-chevron{transform:rotate(-90deg)}
.level-section.collapsed .ls-body{display:none}
.ls-body{padding:32px;background:var(--canvas)}
.ls-empty{font-size:13px;color:var(--muted-soft);font-style:italic;padding:4px 0}
.ls-list{list-style:none;display:flex;flex-direction:column;gap:10px}
.ls-list li{font-size:14px;color:var(--body);line-height:1.6;padding-left:18px;position:relative}
.ls-list li::before{content:'';position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%}
.level-section.junior .ls-list li::before{background:var(--green)}
.level-section.middle .ls-list li::before{background:var(--amber)}
.level-section.senior .ls-list li::before{background:var(--primary)}

/* Examples section */
.sv-examples-title{font-family:var(--serif);font-size:24px;font-weight:400;color:var(--ink);letter-spacing:-0.3px;margin-bottom:16px}
.sv-examples{display:flex;flex-direction:column;gap:16px;margin-bottom:48px}
.example-block{background:var(--dark);border-radius:12px;overflow:hidden}
.example-header{padding:12px 16px;border-bottom:1px solid #2a2825;display:flex;align-items:center;gap:10px}
.example-dots{display:flex;gap:5px}
.example-dots span{width:10px;height:10px;border-radius:50%;background:#333}
.example-dots span:nth-child(1){background:#ff5f57}
.example-dots span:nth-child(2){background:#febc2e}
.example-dots span:nth-child(3){background:#28c840}
.example-title{font-size:12px;color:var(--on-dark-soft);font-weight:500}
.example-lang{margin-left:auto;font-size:10px;font-family:var(--mono);color:#444;text-transform:uppercase;letter-spacing:.5px}
.example-code{padding:16px 20px;font-family:var(--mono);font-size:13px;line-height:1.7;color:#d4d4d4;white-space:pre;overflow-x:auto}
.example-note{padding:12px 16px;border-top:1px solid #2a2825;font-size:12px;color:var(--on-dark-soft);line-height:1.6}
/* Syntax colors */
.kw{color:#569cd6} .str{color:#ce9178} .cmt{color:#6a9955;font-style:italic}
.num{color:#b5cea8} .fn{color:#dcdcaa} .type{color:#4ec9b0}
.http-method{color:#569cd6;font-weight:600} .http-path{color:#ce9178}
.http-status{color:#b5cea8} .key{color:#9cdcfe} .val{color:#ce9178}

/* Insight callout */
.sv-insight{margin-bottom:36px;padding:20px 24px;background:var(--surface-soft);border-left:3px solid var(--primary);border-radius:0 8px 8px 0}
.sv-insight-label{font-size:10px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:var(--primary);margin-bottom:8px}
.sv-insight-text{font-size:15px;color:#252523;line-height:1.7;font-style:italic}
.sv-insight-text::before{content:'\201C';font-family:var(--serif);font-size:28px;color:var(--primary);line-height:0;vertical-align:-10px;margin-right:4px;opacity:.6}

/* Richer bullets */
.ls-list li strong{color:var(--ink);font-weight:600}
.ls-list li code{font-family:var(--mono);font-size:12px;background:var(--surface-cream);padding:1px 5px;border-radius:3px;color:#252523}

/* Best practices */
.sv-bp-title{font-family:var(--serif);font-size:26px;font-weight:400;color:var(--ink);letter-spacing:-0.3px;margin-bottom:16px}
.sv-bp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:48px}
.bp-item{padding:14px 16px;border-radius:8px;font-size:13px;line-height:1.65;color:#252523}
.bp-item.do{background:rgba(93,184,114,.07);border-left:3px solid #5db872}
.bp-item.dont{background:rgba(196,69,69,.06);border-left:3px solid #c64545}
.bp-item.warn{background:rgba(232,165,90,.08);border-left:3px solid #e8a55a}
.bp-icon{display:block;font-size:10px;font-weight:700;letter-spacing:1px;margin-bottom:5px}
.bp-icon.do{color:#2d7a43}
.bp-icon.dont{color:#c64545}
.bp-icon.warn{color:#8a5a10}
.bp-item strong{font-weight:600;color:var(--ink)}
@media(max-width:768px){.sv-bp-grid{grid-template-columns:1fr}}

/* Bottom nav */
.sv-bottom-nav{display:flex;align-items:center;justify-content:space-between;padding-top:32px;border-top:1px solid var(--hairline)}
.sv-nav-btn{display:flex;flex-direction:column;gap:3px;padding:12px 20px;border:1px solid var(--hairline);border-radius:8px;cursor:pointer;background:transparent;font-family:var(--sans);text-align:left;transition:background .15s,border-color .15s;min-width:180px;text-decoration:none}
.sv-nav-btn:hover:not(.disabled){background:var(--surface-card);border-color:var(--surface-cream)}
.sv-nav-btn.disabled{opacity:.3;cursor:not-allowed;pointer-events:none}
.sv-nav-btn.next{text-align:right;align-items:flex-end}
.sv-nav-direction{font-size:11px;color:var(--muted);font-weight:500;text-transform:uppercase;letter-spacing:.8px;display:flex;align-items:center;gap:4px}
.sv-nav-name{font-size:14px;color:var(--ink);font-weight:500}
.sv-pos{font-size:13px;color:var(--muted);font-family:var(--mono)}

/* Responsive */
@media(max-width:900px){
  .sidebar{width:260px}
  .main{margin-left:260px}
  .skill-view{padding:32px 32px 60px}
  .sv-title{font-size:38px}
}
@media(max-width:640px){
  .sidebar{transform:translateX(-100%);transition:transform .3s}
  .sidebar.open{transform:translateX(0)}
  .main{margin-left:0}
  .skill-view{padding:24px 20px 60px}
}
```

- [ ] **Step 2: Verify the file exists**

```bash
wc -l css/styles.css
```

Expected: a line count > 100.

---

## Task 3: Create `js/app.js` with search logic

Move `app.js` to `js/app.js` and append the search feature.

**Files:**
- Create: `js/app.js`

- [ ] **Step 1: Create `js/` directory and copy `app.js`**

```bash
mkdir -p js
cp app.js js/app.js
```

- [ ] **Step 2: Append search logic to `js/app.js`**

Add the following to the **end** of `js/app.js`:

```javascript
// ── Search ──────────────────────────────────────────
let searchQuery = '';

const searchInput = document.getElementById('sb-search-input');
const searchClear = document.getElementById('sb-search-clear');

searchInput.addEventListener('input', function() {
  searchQuery = searchInput.value.trim().toLowerCase();
  searchClear.classList.toggle('visible', searchQuery.length > 0);
  applySearch();
});

searchInput.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') clearSearch();
});

searchClear.addEventListener('click', clearSearch);

function clearSearch() {
  searchInput.value = '';
  searchQuery = '';
  searchClear.classList.remove('visible');
  applySearch();
}

function applySearch() {
  var noResults = document.getElementById('sb-no-results');

  if (!searchQuery) {
    document.querySelectorAll('.sb-skill').forEach(function(el) {
      el.classList.remove('dimmed');
    });
    if (noResults) noResults.remove();
    applyLevelFilter();
    return;
  }

  var matchCount = 0;
  document.querySelectorAll('.sb-skill').forEach(function(el) {
    var skillId = el.dataset.skillId;
    var skill = ALL_SKILLS.find(function(s) { return s.id === skillId; });
    if (!skill) return;
    var nameMatch = skill.name.toLowerCase().indexOf(searchQuery) !== -1;
    var levelMatch = activeLevel === 'all' || skill.levels.indexOf(activeLevel) !== -1;
    var match = nameMatch && levelMatch;
    el.classList.toggle('dimmed', !match);
    if (match) matchCount++;
  });

  // Uncollapse categories that have at least one visible match
  document.querySelectorAll('.sb-cat').forEach(function(catEl) {
    var skills = catEl.querySelectorAll('.sb-skill');
    var hasMatch = false;
    skills.forEach(function(el) { if (!el.classList.contains('dimmed')) hasMatch = true; });
    if (hasMatch) catEl.classList.remove('closed');
  });

  // No-results message
  if (matchCount === 0) {
    if (!noResults) {
      noResults = document.createElement('p');
      noResults.id = 'sb-no-results';
      noResults.style.cssText = 'font-size:12px;color:#555;padding:16px;text-align:center;';
      noResults.textContent = 'No skills found';
      document.getElementById('sb-nav').appendChild(noResults);
    }
  } else if (noResults) {
    noResults.remove();
  }
}
```

- [ ] **Step 3: Verify the file has the search functions**

```bash
grep -n "applySearch\|clearSearch\|sb-search-input" js/app.js
```

Expected: several matching lines.

---

## Task 4: Update `index.html`

Remove the `<style>` block, update all script/link paths, add search bar HTML.

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Replace the full `index.html` with the new shell**

Write the following as the complete new `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Backend Engineering Skill Tree</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/styles.css">
</head>
<body>

<!-- Sidebar -->
<aside class="sidebar" id="sidebar">
  <div class="sb-brand">
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <line x1="10" y1="1" x2="10" y2="19" stroke="#cc785c" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="1" y1="10" x2="19" y2="10" stroke="#cc785c" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="3.22" y1="3.22" x2="16.78" y2="16.78" stroke="#cc785c" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="16.78" y1="3.22" x2="3.22" y2="16.78" stroke="#cc785c" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <span class="sb-brand-text">BE <span class="sb-brand-accent">Skill</span> Tree</span>
  </div>
  <div class="sb-search">
    <input type="text" id="sb-search-input" class="sb-search-input" placeholder="Search skills…" autocomplete="off">
    <button class="sb-search-clear" id="sb-search-clear" aria-label="Clear search">×</button>
  </div>
  <div class="sb-filter">
    <button class="sb-filter-btn active" data-level="all">All</button>
    <button class="sb-filter-btn" data-level="junior">Junior</button>
    <button class="sb-filter-btn" data-level="middle">Middle</button>
    <button class="sb-filter-btn" data-level="senior">Senior</button>
  </div>
  <nav class="sb-nav" id="sb-nav"></nav>
</aside>

<!-- Main content -->
<div class="main">
  <div class="topbar">
    <div class="topbar-bread">
      <span class="topbar-cat" id="tb-cat">—</span>
      <span class="topbar-sep">›</span>
      <span class="topbar-skill" id="tb-skill">—</span>
    </div>
    <div class="topbar-right">
      <span class="topbar-counter" id="tb-counter">1 / 1</span>
      <span class="topbar-hint">← → navigate</span>
      <button class="topbar-nav-btn" id="tb-prev" onclick="navigate(-1)">← Prev</button>
      <button class="topbar-nav-btn" id="tb-next" onclick="navigate(1)">Next →</button>
    </div>
  </div>
  <div class="skill-view" id="skill-view"></div>
</div>

<script>
const CATS = [];
</script>
<script src="data/data.js"></script>
<script src="data/data2.js"></script>
<script src="data/data3.js"></script>
<script src="data/data4.js"></script>
<script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Verify the style block is gone and new paths are present**

```bash
grep -n "<style\|css/styles\|js/app\|data/data" index.html
```

Expected: lines referencing `css/styles.css`, `js/app.js`, `data/data.js` etc. — no `<style>` tag.

---

## Task 5: Add `vercel.json`

- [ ] **Step 1: Create `vercel.json`**

```json
{}
```

This is sufficient — Vercel auto-detects a static site when `index.html` is at the repo root.

---

## Task 6: Remove old root files

- [ ] **Step 1: Delete the old root-level files**

```bash
rm app.js data.js data2.js data3.js data4.js
```

- [ ] **Step 2: Verify they are gone**

```bash
ls *.js 2>&1
```

Expected: `ls: cannot access '*.js': No such file or directory`

---

## Task 7: Verify in browser

- [ ] **Step 1: Serve the site locally**

```bash
cd /home/tuan/personal/be-skills && python3 -m http.server 8080
```

Then open `http://localhost:8080` in a browser.

- [ ] **Step 2: Check visual fixes**

- Topbar is taller (64px) than before
- Skill titles are slightly smaller and have tighter tracking
- Sidebar skill names are readable at 14px
- Level section bodies have more internal padding (32px)

- [ ] **Step 3: Test search**

- Type "redis" in the search box → only Redis-related skills visible, others dimmed
- Type a non-existent term (e.g., "zzz") → "No skills found" appears
- Press × or Escape → search clears, all skills restored
- Switch level filter while search active → only skills matching BOTH filter and query are visible
- Press ← / → while search box is focused → navigation does NOT trigger (input has focus)

- [ ] **Step 4: Test navigation**

- Click a skill in the sidebar → correct skill loads in main panel
- ← / → keys navigate when search is not focused
- Prev/Next buttons in topbar work

---

## Hosting on Vercel

After verifying locally:

1. Push the repo to GitHub (create one if needed: `gh repo create`)
2. Go to [vercel.com](https://vercel.com) → Import Project → select your repo
3. Leave all settings as default (no build command, output dir = `.`)
4. Click Deploy — live URL provided immediately
5. Every future push to `main` auto-deploys
