# Revision & Level Check Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add flashcard revision mode, per-skill level check (quiz + checklist), and global level quiz to the BE Skill Tree — persisted to Supabase for signed-in users and localStorage for anonymous readers.

**Architecture:** Inline mode transformations — clicking "Flashcard" or "Check my level" replaces `#skill-view` content in-place; "← Back" restores it. Four new vanilla JS files expose global functions called by inline `onclick` handlers. A shared `progress-store.js` abstracts all Supabase / localStorage I/O.

**Tech Stack:** Vanilla JS (ES6), Supabase JS v2 (already loaded), localStorage, CSS custom properties (existing design tokens).

---

## File Map

| Action | File | Responsibility |
|---|---|---|
| Create | `js/progress-store.js` | Unified save/load for all progress types; Supabase ↔ localStorage; sidebar + badge refresh |
| Create | `js/flashcard.js` | Flashcard mode: build cards from bullets, render, flip, mark, summary |
| Create | `js/level-check.js` | Per-skill level check: quiz step, checklist step, result computation |
| Create | `js/global-quiz.js` | Global quiz: question sampling, render, result, category breakdown |
| Modify | `index.html` | Add 4 `<script>` tags + "Take Level Quiz" topbar button |
| Modify | `js/app.js` | Add `sv-actions` row in `renderSkill()`; call `refreshProgressIndicators()` after `buildSidebar()` |
| Modify | `css/styles.css` | All new component styles appended at bottom |

---

## Task 1: Supabase Tables

**Files:** none (manual SQL in Supabase dashboard)

- [ ] **Step 1: Open Supabase SQL Editor**

Go to your Supabase project dashboard → SQL Editor → New query.

- [ ] **Step 2: Create the three tables**

```sql
-- Flashcard progress: one row per (user, skill)
CREATE TABLE IF NOT EXISTS flashcard_progress (
  skill_id    TEXT        NOT NULL,
  uid         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_states JSONB       NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);

-- Per-skill level assessment
CREATE TABLE IF NOT EXISTS level_assessment (
  skill_id       TEXT        NOT NULL,
  uid            UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  level          TEXT        NOT NULL,
  quiz_data      JSONB       NOT NULL DEFAULT '{}',
  checklist_data JSONB       NOT NULL DEFAULT '{}',
  assessed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);

-- Global level assessment: one row per user
CREATE TABLE IF NOT EXISTS global_level_assessment (
  uid         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  level       TEXT        NOT NULL,
  score_data  JSONB       NOT NULL DEFAULT '{}',
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

- [ ] **Step 3: Enable Row-Level Security and add policies**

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

- [ ] **Step 4: Verify**

Run `SELECT tablename FROM pg_tables WHERE schemaname = 'public';` — should list `flashcard_progress`, `level_assessment`, `global_level_assessment`.

- [ ] **Step 5: Commit**

```bash
git commit --allow-empty -m "chore: Supabase tables created for revision & level check"
```

---

## Task 2: js/progress-store.js

**Files:**
- Create: `js/progress-store.js`

Depends on globals from already-loaded scripts: `supabaseClient` and `currentUser` (supabase.js), `ALL_SKILLS` (app.js).

- [ ] **Step 1: Create js/progress-store.js**

```js
// js/progress-store.js
// Requires supabase.js (supabaseClient, currentUser) and app.js (ALL_SKILLS) loaded before this.

// ── Flashcard progress ──────────────────────────────────────────────────────

async function saveFlashcardProgress(skillId, cardStates) {
  localStorage.setItem('fc_' + skillId, JSON.stringify(cardStates));
  if (!currentUser) return;
  await supabaseClient.from('flashcard_progress').upsert(
    { skill_id: skillId, uid: currentUser.id, card_states: cardStates, updated_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  );
}

async function loadFlashcardProgress(skillId) {
  if (currentUser) {
    var r = await supabaseClient
      .from('flashcard_progress').select('card_states')
      .eq('skill_id', skillId).eq('uid', currentUser.id).maybeSingle();
    if (r.data) return r.data.card_states;
  }
  var raw = localStorage.getItem('fc_' + skillId);
  return raw ? JSON.parse(raw) : null;
}

// ── Level assessment ────────────────────────────────────────────────────────

async function saveLevelAssessment(skillId, level, quizData, checklistData) {
  localStorage.setItem('la_' + skillId, JSON.stringify({ level: level, quiz: quizData, checklist: checklistData }));
  if (!currentUser) return;
  await supabaseClient.from('level_assessment').upsert(
    { skill_id: skillId, uid: currentUser.id, level: level, quiz_data: quizData, checklist_data: checklistData, assessed_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  );
}

async function loadLevelAssessment(skillId) {
  if (currentUser) {
    var r = await supabaseClient
      .from('level_assessment').select('level, quiz_data, checklist_data')
      .eq('skill_id', skillId).eq('uid', currentUser.id).maybeSingle();
    if (r.data) return { level: r.data.level, quiz: r.data.quiz_data, checklist: r.data.checklist_data };
  }
  var raw = localStorage.getItem('la_' + skillId);
  return raw ? JSON.parse(raw) : null;
}

// ── Global level ────────────────────────────────────────────────────────────

async function saveGlobalLevel(level, scoreData) {
  localStorage.setItem('global_level', JSON.stringify({ level: level, scores: scoreData }));
  if (!currentUser) return;
  await supabaseClient.from('global_level_assessment').upsert(
    { uid: currentUser.id, level: level, score_data: scoreData, assessed_at: new Date().toISOString() },
    { onConflict: 'uid' }
  );
}

async function loadGlobalLevel() {
  if (currentUser) {
    var r = await supabaseClient
      .from('global_level_assessment').select('level, score_data')
      .eq('uid', currentUser.id).maybeSingle();
    if (r.data) return { level: r.data.level, scores: r.data.score_data };
  }
  var raw = localStorage.getItem('global_level');
  return raw ? JSON.parse(raw) : null;
}

// ── Migration: localStorage → Supabase on sign-in ──────────────────────────

async function migrateLocalStorageToSupabase() {
  if (!currentUser) return;
  var keys = [];
  for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (!key) continue;
    try {
      if (key.startsWith('fc_')) {
        var states = JSON.parse(localStorage.getItem(key));
        await supabaseClient.from('flashcard_progress').upsert(
          { skill_id: key.slice(3), uid: currentUser.id, card_states: states, updated_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        );
      } else if (key.startsWith('la_')) {
        var payload = JSON.parse(localStorage.getItem(key));
        await supabaseClient.from('level_assessment').upsert(
          { skill_id: key.slice(3), uid: currentUser.id, level: payload.level, quiz_data: payload.quiz, checklist_data: payload.checklist, assessed_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        );
      }
    } catch (e) { /* skip malformed entries */ }
  }

  var glRaw = localStorage.getItem('global_level');
  if (glRaw) {
    try {
      var gl = JSON.parse(glRaw);
      await supabaseClient.from('global_level_assessment').upsert(
        { uid: currentUser.id, level: gl.level, score_data: gl.scores, assessed_at: new Date().toISOString() },
        { onConflict: 'uid', ignoreDuplicates: true }
      );
    } catch (e) {}
  }
}

// ── Sidebar + topbar badge refresh ─────────────────────────────────────────

async function refreshProgressIndicators() {
  var fcMap = {}, laMap = {};

  if (currentUser) {
    var results = await Promise.all([
      supabaseClient.from('flashcard_progress').select('skill_id, card_states').eq('uid', currentUser.id),
      supabaseClient.from('level_assessment').select('skill_id, level').eq('uid', currentUser.id)
    ]);
    (results[0].data || []).forEach(function(r) { fcMap[r.skill_id] = r.card_states; });
    (results[1].data || []).forEach(function(r) { laMap[r.skill_id] = r.level; });
  } else {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    keys.forEach(function(k) {
      if (!k) return;
      try {
        if (k.startsWith('fc_')) fcMap[k.slice(3)] = JSON.parse(localStorage.getItem(k));
        else if (k.startsWith('la_')) laMap[k.slice(3)] = JSON.parse(localStorage.getItem(k)).level;
      } catch (e) {}
    });
  }

  document.querySelectorAll('.sb-skill').forEach(function(el) {
    var sid = el.dataset.skillId;
    var fc = fcMap[sid];
    var laLevel = laMap[sid];
    var existing = el.querySelector('.sb-skill-indicators');
    if (existing) existing.remove();
    if (!fc && !laLevel) return;

    var ind = document.createElement('span');
    ind.className = 'sb-skill-indicators';

    if (laLevel) {
      var dot = document.createElement('span');
      dot.className = 'sb-level-dot ' + laLevel;
      ind.appendChild(dot);
    }
    if (fc) {
      var known = (fc.known || []).length;
      var total = known + (fc.review || []).length;
      if (total > 0) {
        var prog = document.createElement('span');
        prog.className = 'sb-fc-progress';
        prog.textContent = known + '/' + total;
        ind.appendChild(prog);
      }
    }
    el.appendChild(ind);
  });

  // Topbar level badge
  var gd = null;
  if (currentUser) {
    var gr = await supabaseClient.from('global_level_assessment').select('level').eq('uid', currentUser.id).maybeSingle();
    if (gr.data) gd = { level: gr.data.level };
  }
  if (!gd) {
    var raw = localStorage.getItem('global_level');
    if (raw) try { gd = JSON.parse(raw); } catch (e) {}
  }

  var badgeEl = document.getElementById('topbar-level-badge');
  if (gd) {
    if (!badgeEl) {
      badgeEl = document.createElement('span');
      badgeEl.id = 'topbar-level-badge';
      var authEl = document.getElementById('topbar-auth');
      if (authEl) authEl.parentNode.insertBefore(badgeEl, authEl);
    }
    var lvlCapital = gd.level.charAt(0).toUpperCase() + gd.level.slice(1);
    badgeEl.className = 'topbar-level-badge topbar-level-' + gd.level;
    badgeEl.textContent = lvlCapital;
  } else if (badgeEl) {
    badgeEl.remove();
  }
}

// ── Auth hook ───────────────────────────────────────────────────────────────

supabaseClient.auth.onAuthStateChange(function(event, session) {
  if (event === 'SIGNED_IN') {
    migrateLocalStorageToSupabase().then(function() { refreshProgressIndicators(); });
  } else {
    refreshProgressIndicators();
  }
});
```

- [ ] **Step 2: Verify it loads without errors**

Open the browser console. No errors related to `progress-store.js` should appear. (The script isn't loaded yet — this step is a reminder to verify after Task 6 wires it in.)

- [ ] **Step 3: Commit**

```bash
git add js/progress-store.js
git commit -m "feat: add progress-store.js — unified Supabase + localStorage persistence"
```

---

## Task 3: js/flashcard.js

**Files:**
- Create: `js/flashcard.js`

Depends on globals: `ALL_SKILLS` (app.js), `renderSkill` (app.js), `saveFlashcardProgress`, `loadFlashcardProgress`, `refreshProgressIndicators` (progress-store.js).

- [ ] **Step 1: Create js/flashcard.js**

```js
// js/flashcard.js

var _fcSkillId = null;
var _fcCards = [];
var _fcQueue = [];
var _fcCurrentCard = 0;
var _fcStates = { known: [], review: [] };

function _fcExtractFront(html) {
  var div = document.createElement('div');
  div.innerHTML = html;
  var strong = div.querySelector('strong');
  if (strong) return strong.textContent.trim();
  var text = div.textContent.trim();
  return text.length > 80 ? text.substring(0, 80) + '…' : text;
}

function _fcBuildCards(skill) {
  var cards = [];
  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    (skill[lvl] || []).forEach(function(bullet) {
      cards.push({ front: _fcExtractFront(bullet), back: bullet, level: lvl, idx: cards.length });
    });
  });
  return cards;
}

async function enterFlashcardMode(skillId, reviewOnly) {
  _fcSkillId = skillId;
  var skill = ALL_SKILLS.find(function(s) { return s.id === skillId; });
  if (!skill) return;

  _fcCards = _fcBuildCards(skill);
  var saved = await loadFlashcardProgress(skillId);
  _fcStates = saved || { known: [], review: [] };

  if (reviewOnly) {
    _fcQueue = _fcCards.filter(function(c) { return _fcStates.review.indexOf(c.idx) !== -1; });
  } else {
    _fcQueue = _fcCards.slice();
  }

  if (_fcQueue.length === 0) {
    _fcQueue = _fcCards.slice();
    _fcStates = { known: [], review: [] };
  }

  _fcCurrentCard = 0;
  _fcRenderCard();
}

function _fcRenderCard() {
  var card = _fcQueue[_fcCurrentCard];
  var skill = ALL_SKILLS.find(function(s) { return s.id === _fcSkillId; });
  var lvlLabel = card.level.charAt(0).toUpperCase() + card.level.slice(1);

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="renderSkill()">← Back to skill</button>' +
      '<span class="fc-title">' + skill.name + ' — Flashcards (' + _fcCards.length + ' cards)</span>' +
    '</div>' +
    '<div class="fc-body">' +
      '<div class="fc-card">' +
        '<div class="fc-card-front" id="fc-front">' +
          '<div class="fc-card-text">' + card.front + '</div>' +
          '<button class="fc-reveal-btn" onclick="fcReveal()">Reveal</button>' +
        '</div>' +
        '<div class="fc-card-back" id="fc-back" style="display:none">' +
          '<div class="fc-card-text" id="fc-back-text"></div>' +
          '<div class="fc-card-level ' + card.level + '">' + lvlLabel + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="fc-progress">Card ' + (_fcCurrentCard + 1) + ' of ' + _fcQueue.length + ' · ' + lvlLabel + '</div>' +
      '<div class="fc-actions" id="fc-actions" style="display:none">' +
        '<button class="fc-btn fc-btn-review" onclick="fcMark(\'review\')">✗ Need review</button>' +
        '<button class="fc-btn fc-btn-known" onclick="fcMark(\'known\')">✓ Know it</button>' +
      '</div>' +
    '</div>';
}

function fcReveal() {
  var card = _fcQueue[_fcCurrentCard];
  document.getElementById('fc-front').style.display = 'none';
  var back = document.getElementById('fc-back');
  back.style.display = 'flex';
  document.getElementById('fc-back-text').innerHTML = card.back;
  document.getElementById('fc-actions').style.display = 'flex';
}

async function fcMark(status) {
  var idx = _fcQueue[_fcCurrentCard].idx;
  _fcStates.known = _fcStates.known.filter(function(i) { return i !== idx; });
  _fcStates.review = _fcStates.review.filter(function(i) { return i !== idx; });
  _fcStates[status].push(idx);

  await saveFlashcardProgress(_fcSkillId, _fcStates);
  await refreshProgressIndicators();

  _fcCurrentCard++;
  if (_fcCurrentCard >= _fcQueue.length) {
    _fcRenderSummary();
  } else {
    _fcRenderCard();
  }
}

function _fcRenderSummary() {
  var skill = ALL_SKILLS.find(function(s) { return s.id === _fcSkillId; });
  var knownCount = _fcStates.known.length;
  var reviewCount = _fcStates.review.length;

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-summary">' +
      '<div class="fc-summary-title">' + skill.name + ' — Done</div>' +
      '<div class="fc-summary-stats">' +
        '<span class="fc-stat-known">✓ ' + knownCount + ' known</span>' +
        '<span class="fc-stat-review">✗ ' + reviewCount + ' need review</span>' +
      '</div>' +
      '<div class="fc-summary-actions">' +
        (reviewCount > 0 ? '<button class="fc-btn fc-btn-retry" onclick="enterFlashcardMode(\'' + _fcSkillId + '\', true)">Review missed cards</button>' : '') +
        '<button class="fc-btn fc-btn-back" onclick="renderSkill()">Back to skill</button>' +
      '</div>' +
    '</div>';
}
```

- [ ] **Step 2: Commit**

```bash
git add js/flashcard.js
git commit -m "feat: add flashcard.js — per-skill flashcard revision mode"
```

---

## Task 4: js/level-check.js

**Files:**
- Create: `js/level-check.js`

Depends on: `ALL_SKILLS`, `renderSkill` (app.js), `INTERVIEWS` (interviews.js), `saveLevelAssessment`, `refreshProgressIndicators` (progress-store.js).

- [ ] **Step 1: Create js/level-check.js**

```js
// js/level-check.js

var _lcSkillId = null;
var _lcQuestions = [];
var _lcCurrentQ = 0;
var _lcQuizResults = {};

function _lcBuildQuestions(skillId) {
  var iq = (typeof INTERVIEWS !== 'undefined' && INTERVIEWS[skillId]) || {};
  var questions = [];
  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    (iq[lvl] || []).forEach(function(item) {
      questions.push({
        q: typeof item === 'string' ? item : item.q,
        hint: (typeof item === 'object' && item.hint) ? item.hint : null,
        level: lvl
      });
    });
  });
  return questions;
}

function enterLevelCheckMode(skillId) {
  _lcSkillId = skillId;
  _lcQuestions = _lcBuildQuestions(skillId);
  _lcCurrentQ = 0;
  _lcQuizResults = { junior: { correct: 0, total: 0 }, middle: { correct: 0, total: 0 }, senior: { correct: 0, total: 0 } };

  if (_lcQuestions.length === 0) {
    _lcRenderChecklist();
  } else {
    _lcRenderQuestion();
  }
}

function _lcRenderQuestion() {
  var q = _lcQuestions[_lcCurrentQ];
  var skill = ALL_SKILLS.find(function(s) { return s.id === _lcSkillId; });
  var lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1);
  var total = _lcQuestions.length;

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="renderSkill()">← Back to skill</button>' +
      '<span class="fc-title">' + skill.name + ' — Level Check</span>' +
      '<span class="lc-step">Step 1 of 2: Quiz</span>' +
    '</div>' +
    '<div class="lc-progress-bar"><div class="lc-progress-fill" style="width:' + ((_lcCurrentQ / total) * 100) + '%"></div></div>' +
    '<div class="lc-body">' +
      '<div class="lc-q-meta">Question ' + (_lcCurrentQ + 1) + ' of ' + total + ' · ' + lvlLabel + '</div>' +
      '<div class="lc-card">' +
        '<div class="lc-q-text">' + q.q + '</div>' +
        '<button class="fc-reveal-btn" id="lc-reveal-btn" onclick="lcReveal()">Reveal answer</button>' +
        (q.hint ? '<div class="lc-hint" id="lc-hint" style="display:none">' + q.hint + '</div>' : '') +
      '</div>' +
      '<div class="lc-mark-actions" id="lc-mark-actions" style="display:none">' +
        '<button class="fc-btn fc-btn-review" onclick="lcMark(false)">✗ Didn\'t know</button>' +
        '<button class="fc-btn fc-btn-known" onclick="lcMark(true)">✓ Knew it</button>' +
      '</div>' +
    '</div>';
}

function lcReveal() {
  document.getElementById('lc-reveal-btn').style.display = 'none';
  var hint = document.getElementById('lc-hint');
  if (hint) hint.style.display = 'block';
  document.getElementById('lc-mark-actions').style.display = 'flex';
}

function lcMark(correct) {
  var q = _lcQuestions[_lcCurrentQ];
  _lcQuizResults[q.level].total++;
  if (correct) _lcQuizResults[q.level].correct++;
  _lcCurrentQ++;
  if (_lcCurrentQ >= _lcQuestions.length) {
    _lcRenderChecklist();
  } else {
    _lcRenderQuestion();
  }
}

function _lcRenderChecklist() {
  var skill = ALL_SKILLS.find(function(s) { return s.id === _lcSkillId; });
  var lvlLabelMap = { junior: 'Junior', middle: 'Middle', senior: 'Senior' };
  var html =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="renderSkill()">← Back to skill</button>' +
      '<span class="fc-title">' + skill.name + ' — Level Check</span>' +
      '<span class="lc-step">Step 2 of 2: Self-assessment</span>' +
    '</div>' +
    '<div class="lc-body">' +
      '<p class="lc-checklist-intro">Check the bullets you feel confident about:</p>';

  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    var bullets = skill[lvl] || [];
    if (bullets.length === 0) return;
    var qr = _lcQuizResults[lvl];
    var preCheck = qr.total > 0 && (qr.correct / qr.total) >= 0.7;

    html += '<div class="lc-level-group">' +
      '<div class="lc-level-label ' + lvl + '">' + lvlLabelMap[lvl] + '</div>';

    bullets.forEach(function(bullet, i) {
      var div = document.createElement('div');
      div.innerHTML = bullet;
      var text = div.textContent.trim();
      html += '<label class="lc-checkbox-label" for="lc-cb-' + lvl + '-' + i + '">' +
        '<input type="checkbox" class="lc-cb" id="lc-cb-' + lvl + '-' + i + '" data-level="' + lvl + '"' + (preCheck ? ' checked' : '') + '>' +
        '<span>' + text + '</span>' +
      '</label>';
    });

    html += '</div>';
  });

  html += '<button class="lc-result-btn" onclick="lcComputeResult()">See my result →</button>' +
    '</div>';

  document.getElementById('skill-view').innerHTML = html;
}

async function lcComputeResult() {
  var skill = ALL_SKILLS.find(function(s) { return s.id === _lcSkillId; });
  var levelScores = {};
  var checklistData = {};

  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    var bullets = skill[lvl] || [];
    if (bullets.length === 0) { levelScores[lvl] = null; return; }
    var cbs = document.querySelectorAll('.lc-cb[data-level="' + lvl + '"]');
    var checkedCount = document.querySelectorAll('.lc-cb[data-level="' + lvl + '"]:checked').length;
    var pct = Math.round((checkedCount / bullets.length) * 100);
    levelScores[lvl] = { checked: checkedCount, total: bullets.length, pct: pct };
    checklistData[lvl] = [];
    cbs.forEach(function(cb, i) { if (cb.checked) checklistData[lvl].push(i); });
  });

  var resultLevel = 'junior';
  var allSolid = true;
  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    if (levelScores[lvl] === null) return;
    if (levelScores[lvl].pct >= 70 && allSolid) {
      resultLevel = lvl;
    } else {
      allSolid = false;
    }
  });

  await saveLevelAssessment(_lcSkillId, resultLevel, _lcQuizResults, checklistData);
  await refreshProgressIndicators();
  _lcRenderResult(resultLevel, levelScores, skill);
}

function _lcRenderResult(resultLevel, levelScores, skill) {
  var lvlLabelMap = { junior: 'Junior', middle: 'Middle', senior: 'Senior' };

  var barsHtml = ['junior', 'middle', 'senior'].map(function(lvl) {
    var s = levelScores[lvl];
    if (s === null) return '';
    return '<div class="lc-result-row">' +
      '<span class="lc-result-lvl-label ' + lvl + '">' + lvlLabelMap[lvl] + '</span>' +
      '<div class="lc-result-bar-wrap"><div class="lc-result-bar-fill ' + lvl + '" style="width:' + Math.min(s.pct, 100) + '%"></div></div>' +
      '<span class="lc-result-pct">' + s.pct + '%</span>' +
      '<span class="lc-result-status">' + (s.pct >= 70 ? '✓ solid' : 'developing') + '</span>' +
    '</div>';
  }).join('');

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="renderSkill()">← Back to skill</button>' +
    '</div>' +
    '<div class="lc-result-wrap">' +
      '<div class="lc-result-verdict">Your level for <strong>' + skill.name + '</strong>: <span class="lc-verdict-level ' + resultLevel + '">' + lvlLabelMap[resultLevel] + '</span></div>' +
      '<div class="lc-result-bars">' + barsHtml + '</div>' +
      '<div class="lc-result-actions">' +
        '<button class="fc-btn fc-btn-retry" onclick="enterLevelCheckMode(\'' + _lcSkillId + '\')">Retake</button>' +
        '<button class="fc-btn fc-btn-back" onclick="renderSkill()">Back to skill</button>' +
      '</div>' +
    '</div>';
}
```

- [ ] **Step 2: Commit**

```bash
git add js/level-check.js
git commit -m "feat: add level-check.js — per-skill quiz + checklist + result"
```

---

## Task 5: js/global-quiz.js

**Files:**
- Create: `js/global-quiz.js`

Depends on: `ALL_SKILLS`, `CATS`, `INTERVIEWS`, `renderSkill`, `goToId` (app.js), `saveGlobalLevel`, `refreshProgressIndicators` (progress-store.js).

- [ ] **Step 1: Create js/global-quiz.js**

```js
// js/global-quiz.js

var _gqQuestions = [];
var _gqCurrentQ = 0;
var _gqResults = [];

function _gqSample(arr, n) {
  var shuffled = arr.slice();
  for (var i = shuffled.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
  }
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

function _gqBuildPool() {
  var buckets = { junior: [], middle: [], senior: [] };
  ALL_SKILLS.forEach(function(skill) {
    var iq = (typeof INTERVIEWS !== 'undefined' && INTERVIEWS[skill.id]) || {};
    ['junior', 'middle', 'senior'].forEach(function(lvl) {
      (iq[lvl] || []).forEach(function(item) {
        buckets[lvl].push({
          q: typeof item === 'string' ? item : item.q,
          hint: (typeof item === 'object' && item.hint) ? item.hint : null,
          level: lvl,
          skillId: skill.id,
          catId: skill.catId,
          catTitle: skill.catTitle
        });
      });
    });
  });
  return buckets;
}

function enterGlobalQuizMode() {
  var buckets = _gqBuildPool();
  _gqQuestions = [].concat(
    _gqSample(buckets.junior, 8),
    _gqSample(buckets.middle, 8),
    _gqSample(buckets.senior, 4)
  );
  // Shuffle the combined list
  _gqQuestions = _gqSample(_gqQuestions, _gqQuestions.length);
  _gqCurrentQ = 0;
  _gqResults = [];

  if (_gqQuestions.length === 0) {
    document.getElementById('skill-view').innerHTML = '<div class="lc-body"><p class="lc-checklist-intro">No interview questions available yet.</p></div>';
    return;
  }
  _gqRenderQuestion();
}

function _gqRenderQuestion() {
  var q = _gqQuestions[_gqCurrentQ];
  var total = _gqQuestions.length;
  var pct = (_gqCurrentQ / total) * 100;
  var lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1);

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="renderSkill()">← Exit quiz</button>' +
      '<span class="fc-title">Level Quiz</span>' +
    '</div>' +
    '<div class="lc-progress-bar"><div class="lc-progress-fill" style="width:' + pct + '%"></div></div>' +
    '<div class="lc-body">' +
      '<div class="lc-q-meta">Q ' + (_gqCurrentQ + 1) + ' / ' + total + ' · ' + lvlLabel + ' · ' + q.catTitle + '</div>' +
      '<div class="lc-card">' +
        '<div class="lc-q-text">' + q.q + '</div>' +
        '<button class="fc-reveal-btn" id="gq-reveal-btn" onclick="gqReveal()">Reveal answer</button>' +
        (q.hint ? '<div class="lc-hint" id="gq-hint" style="display:none">' + q.hint + '</div>' : '') +
      '</div>' +
      '<div class="lc-mark-actions" id="gq-mark-actions" style="display:none">' +
        '<button class="fc-btn fc-btn-review" onclick="gqMark(false)">✗ Didn\'t know</button>' +
        '<button class="fc-btn fc-btn-known" onclick="gqMark(true)">✓ Knew it</button>' +
      '</div>' +
    '</div>';
}

function gqReveal() {
  document.getElementById('gq-reveal-btn').style.display = 'none';
  var hint = document.getElementById('gq-hint');
  if (hint) hint.style.display = 'block';
  document.getElementById('gq-mark-actions').style.display = 'flex';
}

function gqMark(correct) {
  var q = _gqQuestions[_gqCurrentQ];
  _gqResults.push({ skillId: q.skillId, catId: q.catId, catTitle: q.catTitle, level: q.level, correct: correct });
  _gqCurrentQ++;
  if (_gqCurrentQ >= _gqQuestions.length) {
    _gqComputeResult();
  } else {
    _gqRenderQuestion();
  }
}

async function _gqComputeResult() {
  var levelScores = { junior: { correct: 0, total: 0 }, middle: { correct: 0, total: 0 }, senior: { correct: 0, total: 0 } };
  var catScores = {};

  _gqResults.forEach(function(r) {
    levelScores[r.level].total++;
    if (r.correct) levelScores[r.level].correct++;
    if (!catScores[r.catId]) catScores[r.catId] = { title: r.catTitle, correct: 0, total: 0 };
    catScores[r.catId].total++;
    if (r.correct) catScores[r.catId].correct++;
  });

  var resultLevel = 'junior';
  var allSolid = true;
  ['junior', 'middle', 'senior'].forEach(function(lvl) {
    if (levelScores[lvl].total === 0) return;
    if ((levelScores[lvl].correct / levelScores[lvl].total) >= 0.7 && allSolid) {
      resultLevel = lvl;
    } else {
      allSolid = false;
    }
  });

  await saveGlobalLevel(resultLevel, { levelScores: levelScores, catScores: catScores });
  await refreshProgressIndicators();
  _gqRenderResult(resultLevel, levelScores, catScores);
}

function _gqRenderResult(resultLevel, levelScores, catScores) {
  var lvlLabelMap = { junior: 'Junior', middle: 'Middle', senior: 'Senior' };

  var levelBarsHtml = ['junior', 'middle', 'senior'].map(function(lvl) {
    var s = levelScores[lvl];
    if (s.total === 0) return '';
    var pct = Math.round((s.correct / s.total) * 100);
    return '<div class="lc-result-row">' +
      '<span class="lc-result-lvl-label ' + lvl + '">' + lvlLabelMap[lvl] + '</span>' +
      '<div class="lc-result-bar-wrap"><div class="lc-result-bar-fill ' + lvl + '" style="width:' + pct + '%"></div></div>' +
      '<span class="lc-result-pct">' + pct + '%</span>' +
      '<span class="lc-result-status">' + (pct >= 70 ? '✓ solid' : 'developing') + '</span>' +
    '</div>';
  }).join('');

  var catArr = Object.keys(catScores).map(function(k) {
    return { catId: k, title: catScores[k].title, pct: Math.round((catScores[k].correct / catScores[k].total) * 100) };
  });
  catArr.sort(function(a, b) { return a.pct - b.pct; });

  var catBarsHtml = catArr.map(function(c) {
    var dots = Math.round(c.pct / 25);
    var dotStr = '●'.repeat(dots) + '○'.repeat(4 - dots);
    var lvlLabel = c.pct >= 70 ? 'Senior' : c.pct >= 40 ? 'Middle' : 'Junior';
    var lvlClass = lvlLabel.toLowerCase();
    return '<div class="gq-cat-row">' +
      '<span class="gq-cat-name">' + c.title + '</span>' +
      '<span class="gq-cat-dots">' + dotStr + '</span>' +
      '<span class="gq-cat-level ' + lvlClass + '">' + lvlLabel + '</span>' +
    '</div>';
  }).join('');

  var weakestCatId = catArr.length > 0 ? catArr[0].catId : null;
  var weakSkill = weakestCatId ? ALL_SKILLS.find(function(s) { return s.catId === weakestCatId; }) : null;

  document.getElementById('skill-view').innerHTML =
    '<div class="lc-result-wrap" style="padding-top:32px">' +
      '<div class="lc-result-verdict">Your Backend Engineering Level: <span class="lc-verdict-level ' + resultLevel + '">' + lvlLabelMap[resultLevel] + '</span></div>' +
      '<div class="lc-result-bars">' + levelBarsHtml + '</div>' +
      '<div class="gq-cat-section">' +
        '<div class="gq-cat-title">Breakdown by category</div>' +
        '<div class="gq-cat-list">' + catBarsHtml + '</div>' +
      '</div>' +
      '<div class="lc-result-actions">' +
        '<button class="fc-btn fc-btn-retry" onclick="enterGlobalQuizMode()">Retake</button>' +
        (weakSkill ? '<button class="fc-btn fc-btn-back" onclick="goToId(\'' + weakSkill.id + '\')">Study weak areas</button>' : '') +
      '</div>' +
    '</div>';
}
```

- [ ] **Step 2: Commit**

```bash
git add js/global-quiz.js
git commit -m "feat: add global-quiz.js — 20-question level quiz across all skills"
```

---

## Task 6: Update index.html

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Read the current index.html script block and topbar**

Confirm the topbar-right div ends before `</div>` at the closing of `.topbar-right`, and that the last script tag is `<script src="js/giscus.js"></script>`.

- [ ] **Step 2: Add "Take Level Quiz" button to the topbar**

In `index.html`, find the topbar-right div:
```html
    <div class="topbar-right">
      <div class="topbar-auth" id="topbar-auth">
        <button class="topbar-nav-btn" onclick="openAuthModal()">Sign in</button>
      </div>
```

Add the quiz button before `<div class="topbar-auth"`:
```html
    <div class="topbar-right">
      <button class="topbar-nav-btn topbar-quiz-btn" onclick="enterGlobalQuizMode()">Take Level Quiz</button>
      <div class="topbar-auth" id="topbar-auth">
        <button class="topbar-nav-btn" onclick="openAuthModal()">Sign in</button>
      </div>
```

- [ ] **Step 3: Add script tags for new JS files**

Find the last script tag `<script src="js/giscus.js"></script>` and add after it:
```html
<script src="js/progress-store.js"></script>
<script src="js/flashcard.js"></script>
<script src="js/level-check.js"></script>
<script src="js/global-quiz.js"></script>
```

- [ ] **Step 4: Manual verify**

Open `http://localhost:8080` in browser. Check:
- "Take Level Quiz" button appears in topbar
- No JS errors in console
- Page loads normally

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "feat: wire new JS files and Take Level Quiz button into index.html"
```

---

## Task 7: Update js/app.js

**Files:**
- Modify: `js/app.js`

Two changes: (1) add `sv-actions` row in `renderSkill()`, (2) call `refreshProgressIndicators()` after `buildSidebar()`.

- [ ] **Step 1: Add sv-actions row in renderSkill()**

In `js/app.js`, find the innerHTML assignment inside `renderSkill()`. Find this line:
```js
    <div class="sv-eyebrow"><span class="sv-dot"></span>${skill.catIcon} ${skill.catTitle}</div>
    <h1 class="sv-title">${skill.name}</h1>
    <p class="sv-desc">${skill.desc}</p>
    ${insightHtml}
```

Replace with:
```js
    <div class="sv-eyebrow"><span class="sv-dot"></span>${skill.catIcon} ${skill.catTitle}</div>
    <h1 class="sv-title">${skill.name}</h1>
    <p class="sv-desc">${skill.desc}</p>
    <div class="sv-actions">
      <button class="sv-action-btn" onclick="enterFlashcardMode('${skill.id}')">📇 Flashcard (${(['junior','middle','senior'].reduce((n,l)=>n+(skill[l]||[]).length,0))})</button>
      <button class="sv-action-btn" onclick="enterLevelCheckMode('${skill.id}')">🎯 Check my level</button>
    </div>
    ${insightHtml}
```

- [ ] **Step 2: Call refreshProgressIndicators after buildSidebar()**

Find the `buildSidebar` function in `js/app.js`. It ends with setting `nav.innerHTML`. After the function's closing brace, find where `buildSidebar()` is called at the top of the file (it's called directly, not inside DOMContentLoaded). 

Find this call at the top-level of app.js:
```js
buildSidebar();
```

Add the progress indicator refresh after it:
```js
buildSidebar();
if (typeof refreshProgressIndicators === 'function') refreshProgressIndicators();
```

- [ ] **Step 3: Manual verify**

Open `http://localhost:8080`. On any skill:
- "📇 Flashcard (N)" button appears below the description
- "🎯 Check my level" button appears next to it
- Clicking "Flashcard" shows the flashcard view with "← Back to skill", a card, and "Reveal"
- Clicking "← Back to skill" returns to normal skill view
- Clicking "Check my level" shows the quiz (if INTERVIEWS has data for that skill) or directly shows the checklist
- Clicking "Take Level Quiz" in topbar shows the global quiz

- [ ] **Step 4: Commit**

```bash
git add js/app.js
git commit -m "feat: wire flashcard and level-check entry points into renderSkill"
```

---

## Task 8: Update css/styles.css

**Files:**
- Modify: `css/styles.css`

Append all new styles at the bottom of the file.

- [ ] **Step 1: Append styles to css/styles.css**

Open `css/styles.css` and append the following at the very end:

```css
/* ═══════════════════════════════════════════════════════════════
   REVISION & LEVEL CHECK
   ═══════════════════════════════════════════════════════════════ */

/* ── Skill view action buttons ───────────────────────────────── */
.sv-actions {
  display: flex;
  gap: 8px;
  margin: 16px 0 24px;
  flex-wrap: wrap;
}
.sv-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid var(--hairline);
  border-radius: 8px;
  background: var(--surface-card);
  color: var(--body);
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s, border-color .15s, color .15s;
}
.sv-action-btn:hover {
  background: var(--surface-cream);
  border-color: var(--primary);
  color: var(--primary);
}

/* ── Shared header / back button ─────────────────────────────── */
.fc-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 28px;
  flex-wrap: wrap;
}
.fc-back-btn {
  background: none;
  border: none;
  color: var(--muted);
  font-family: var(--sans);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
  flex-shrink: 0;
}
.fc-back-btn:hover { color: var(--ink); }
.fc-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--body);
}

/* ── Shared action buttons ───────────────────────────────────── */
.fc-btn {
  padding: 10px 20px;
  border-radius: 8px;
  border: 1px solid var(--hairline);
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s, color .15s, border-color .15s;
}
.fc-btn-known {
  background: var(--teal);
  color: #fff;
  border-color: var(--teal);
}
.fc-btn-known:hover { background: #4aa191; border-color: #4aa191; }
.fc-btn-review {
  background: var(--surface-card);
  color: var(--body);
}
.fc-btn-review:hover { background: var(--surface-cream); border-color: var(--primary); color: var(--primary); }
.fc-btn-retry {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
.fc-btn-retry:hover { background: var(--primary-active); border-color: var(--primary-active); }
.fc-btn-back {
  background: var(--surface-card);
  color: var(--body);
}
.fc-btn-back:hover { background: var(--surface-cream); }

/* ── Flashcard ───────────────────────────────────────────────── */
.fc-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.fc-card {
  width: 100%;
  max-width: 600px;
  min-height: 200px;
  background: var(--surface-card);
  border: 1px solid var(--hairline);
  border-radius: 12px;
  padding: 32px;
}
.fc-card-front,
.fc-card-back {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  text-align: center;
}
.fc-card-text {
  font-size: 16px;
  color: var(--ink);
  line-height: 1.5;
}
.fc-card-level {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 3px 10px;
  border-radius: 20px;
}
.fc-card-level.junior { background: rgba(93,184,114,.15); color: var(--green); }
.fc-card-level.middle { background: rgba(232,165,90,.15); color: var(--amber); }
.fc-card-level.senior { background: rgba(204,120,92,.15); color: var(--primary); }

.fc-reveal-btn {
  padding: 9px 20px;
  background: var(--dark);
  color: var(--on-dark);
  border: none;
  border-radius: 8px;
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s;
}
.fc-reveal-btn:hover { background: var(--dark-el); }

.fc-progress {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
}
.fc-actions {
  display: flex;
  gap: 12px;
}

.fc-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 48px 0;
  text-align: center;
}
.fc-summary-title {
  font-family: var(--serif);
  font-size: 24px;
  color: var(--ink);
}
.fc-summary-stats {
  display: flex;
  gap: 32px;
  font-size: 16px;
}
.fc-stat-known { color: var(--teal); font-weight: 500; }
.fc-stat-review { color: var(--primary); font-weight: 500; }
.fc-summary-actions {
  display: flex;
  gap: 12px;
}

/* ── Level check ─────────────────────────────────────────────── */
.lc-step {
  font-size: 12px;
  color: var(--muted);
  font-family: var(--mono);
  margin-left: auto;
}
.lc-progress-bar {
  height: 3px;
  background: var(--hairline);
  border-radius: 2px;
  margin-bottom: 28px;
}
.lc-progress-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 2px;
  transition: width .3s;
}
.lc-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.lc-q-meta {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
}
.lc-card {
  background: var(--surface-card);
  border: 1px solid var(--hairline);
  border-radius: 12px;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.lc-q-text {
  font-size: 16px;
  color: var(--ink);
  line-height: 1.55;
}
.lc-hint {
  font-size: 13px;
  color: var(--muted);
  background: var(--surface-soft);
  border-radius: 8px;
  padding: 12px 16px;
  line-height: 1.5;
}
.lc-mark-actions {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}

/* checklist */
.lc-checklist-intro {
  font-size: 14px;
  color: var(--muted);
  margin-bottom: 4px;
}
.lc-level-group {
  margin-bottom: 8px;
}
.lc-level-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--hairline);
}
.lc-level-label.junior { color: var(--green); }
.lc-level-label.middle { color: var(--amber); }
.lc-level-label.senior { color: var(--primary); }

.lc-checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 0;
  cursor: pointer;
  font-size: 14px;
  color: var(--body);
  line-height: 1.4;
}
.lc-checkbox-label:hover { color: var(--ink); }
.lc-cb {
  margin-top: 2px;
  flex-shrink: 0;
  width: 15px;
  height: 15px;
  accent-color: var(--primary);
}

.lc-result-btn {
  align-self: flex-start;
  margin-top: 12px;
  padding: 10px 20px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-family: var(--sans);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s;
}
.lc-result-btn:hover { background: var(--primary-active); }

/* result */
.lc-result-wrap {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 560px;
}
.lc-result-verdict {
  font-size: 20px;
  color: var(--ink);
  line-height: 1.4;
}
.lc-verdict-level {
  font-weight: 600;
}
.lc-verdict-level.junior { color: var(--green); }
.lc-verdict-level.middle { color: var(--amber); }
.lc-verdict-level.senior { color: var(--primary); }

.lc-result-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.lc-result-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.lc-result-lvl-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .5px;
  text-transform: uppercase;
  width: 52px;
  flex-shrink: 0;
}
.lc-result-lvl-label.junior { color: var(--green); }
.lc-result-lvl-label.middle { color: var(--amber); }
.lc-result-lvl-label.senior { color: var(--primary); }
.lc-result-bar-wrap {
  flex: 1;
  height: 8px;
  background: var(--hairline);
  border-radius: 4px;
  overflow: hidden;
}
.lc-result-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width .5s;
}
.lc-result-bar-fill.junior { background: var(--green); }
.lc-result-bar-fill.middle { background: var(--amber); }
.lc-result-bar-fill.senior { background: var(--primary); }
.lc-result-pct {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  width: 34px;
  text-align: right;
  flex-shrink: 0;
}
.lc-result-status {
  font-size: 12px;
  color: var(--muted);
  width: 82px;
  flex-shrink: 0;
}
.lc-result-actions {
  display: flex;
  gap: 12px;
}

/* ── Global quiz category breakdown ──────────────────────────── */
.gq-cat-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.gq-cat-title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .8px;
  text-transform: uppercase;
  color: var(--muted);
}
.gq-cat-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.gq-cat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}
.gq-cat-name {
  flex: 1;
  color: var(--body);
}
.gq-cat-dots {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  letter-spacing: 2px;
}
.gq-cat-level {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .5px;
  text-transform: uppercase;
  width: 52px;
  text-align: right;
}
.gq-cat-level.junior { color: var(--green); }
.gq-cat-level.middle { color: var(--amber); }
.gq-cat-level.senior { color: var(--primary); }

/* ── Sidebar indicators ──────────────────────────────────────── */
.sb-skill-indicators {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  flex-shrink: 0;
}
.sb-level-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.sb-level-dot.junior { background: var(--green); }
.sb-level-dot.middle { background: var(--amber); }
.sb-level-dot.senior { background: var(--primary); }
.sb-fc-progress {
  font-family: var(--mono);
  font-size: 10px;
  color: #444;
}

/* ── Topbar level badge ──────────────────────────────────────── */
.topbar-level-badge {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .5px;
  text-transform: uppercase;
  padding: 3px 10px;
  border-radius: 20px;
  flex-shrink: 0;
}
.topbar-level-junior { background: rgba(93,184,114,.15); color: var(--green); }
.topbar-level-middle { background: rgba(232,165,90,.15); color: var(--amber); }
.topbar-level-senior { background: rgba(204,120,92,.15); color: var(--primary); }

/* ── Topbar quiz button ──────────────────────────────────────── */
.topbar-quiz-btn {
  border-color: var(--primary) !important;
  color: var(--primary) !important;
}
.topbar-quiz-btn:hover {
  background: rgba(204,120,92,.08) !important;
}
```

- [ ] **Step 2: Manual verify styling**

Open `http://localhost:8080`. Verify:
- "📇 Flashcard" and "🎯 Check my level" buttons look correct below skill description
- "Take Level Quiz" in topbar has coral border
- Flashcard card has proper card appearance with center-aligned text and Reveal button
- After clicking "✓ Know it" or "✗ Need review" several times, summary screen appears
- Level check quiz screen looks clean with a progress bar
- Level check checklist renders with grouped bullets and checkboxes
- Result screen shows bars with correct colors (green Junior, amber Middle, coral Senior)
- Global quiz flow works end-to-end with category breakdown on result screen
- After completing a level check, a colored dot appears next to the skill in the sidebar
- After completing global quiz, a level badge (e.g. "Middle") appears in the topbar

- [ ] **Step 3: Commit**

```bash
git add css/styles.css
git commit -m "feat: add CSS for flashcard, level-check, and global-quiz UI"
```

---

## Final Verification

- [ ] **Anonymous user flow**

Without signing in:
1. Go to "REST API Design"
2. Click "📇 Flashcard (N)" → complete a few cards, mark some "Need review" → see summary
3. Navigate away and back → flashcard button still works (localStorage persisted)
4. Click "🎯 Check my level" → complete quiz → complete checklist → see result with bars
5. Sidebar shows a colored dot next to REST API Design and a flashcard count
6. Click "Take Level Quiz" in topbar → complete 20 questions → see global result with category breakdown
7. Topbar shows level badge

- [ ] **Sign-in migration**

1. Complete flashcard and level check as anonymous (steps above)
2. Sign in with GitHub or email
3. Sidebar indicators still show
4. Check Supabase dashboard → `flashcard_progress` and `level_assessment` tables have rows for the user

- [ ] **Final commit**

```bash
git add -A
git commit -m "feat: revision & level check complete — flashcard, per-skill level check, global quiz"
```
