// js/progress-store.js
// Requires supabase.js (supabaseClient, currentUser) and app.js (ALL_SKILLS) loaded before this.

// ── Flashcard progress ──────────────────────────────────────────────────────

async function saveFlashcardProgress(skillId, cardStates) {
  localStorage.setItem('fc_' + skillId, JSON.stringify(cardStates));
  const user = currentUser;
  if (!user) return;
  await supabaseClient.from('flashcard_progress').upsert(
    { skill_id: skillId, uid: user.id, card_states: cardStates, updated_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  );
}

async function loadFlashcardProgress(skillId) {
  const user = currentUser;
  if (user) {
    const r = await supabaseClient
      .from('flashcard_progress').select('card_states')
      .eq('skill_id', skillId).eq('uid', user.id).maybeSingle();
    if (r.error) {
      console.warn('[progress-store] loadFlashcardProgress:', r.error.message);
    } else if (r.data) {
      return r.data.card_states;
    }
  }
  const raw = localStorage.getItem('fc_' + skillId);
  return raw ? JSON.parse(raw) : null;
}

// ── Level assessment ────────────────────────────────────────────────────────

async function saveLevelAssessment(skillId, level, quizData, checklistData) {
  localStorage.setItem('la_' + skillId, JSON.stringify({ level: level, quiz: quizData, checklist: checklistData }));
  const user = currentUser;
  if (!user) return;
  await supabaseClient.from('level_assessment').upsert(
    { skill_id: skillId, uid: user.id, level: level, quiz_data: quizData, checklist_data: checklistData, assessed_at: new Date().toISOString() },
    { onConflict: 'skill_id,uid' }
  );
}

async function loadLevelAssessment(skillId) {
  const user = currentUser;
  if (user) {
    const r = await supabaseClient
      .from('level_assessment').select('level, quiz_data, checklist_data')
      .eq('skill_id', skillId).eq('uid', user.id).maybeSingle();
    if (r.error) {
      console.warn('[progress-store] loadLevelAssessment:', r.error.message);
    } else if (r.data) {
      return { level: r.data.level, quiz: r.data.quiz_data, checklist: r.data.checklist_data };
    }
  }
  const raw = localStorage.getItem('la_' + skillId);
  return raw ? JSON.parse(raw) : null;
}

// ── Global level ────────────────────────────────────────────────────────────

async function saveGlobalLevel(level, scoreData) {
  localStorage.setItem('global_level', JSON.stringify({ level: level, scores: scoreData }));
  const user = currentUser;
  if (!user) return;
  await supabaseClient.from('global_level_assessment').upsert(
    { uid: user.id, level: level, score_data: scoreData, assessed_at: new Date().toISOString() },
    { onConflict: 'uid' }
  );
}

async function loadGlobalLevel() {
  const user = currentUser;
  if (user) {
    const r = await supabaseClient
      .from('global_level_assessment').select('level, score_data')
      .eq('uid', user.id).maybeSingle();
    if (r.error) {
      console.warn('[progress-store] loadGlobalLevel:', r.error.message);
    } else if (r.data) {
      return { level: r.data.level, scores: r.data.score_data };
    }
  }
  const raw = localStorage.getItem('global_level');
  return raw ? JSON.parse(raw) : null;
}

// ── Migration: localStorage → Supabase on sign-in ──────────────────────────

async function migrateLocalStorageToSupabase() {
  if (!currentUser) return;
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (!key) continue;
    try {
      if (key.startsWith('fc_')) {
        const states = JSON.parse(localStorage.getItem(key));
        await supabaseClient.from('flashcard_progress').upsert(
          { skill_id: key.slice(3), uid: currentUser.id, card_states: states, updated_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        );
      } else if (key.startsWith('la_')) {
        const payload = JSON.parse(localStorage.getItem(key));
        await supabaseClient.from('level_assessment').upsert(
          { skill_id: key.slice(3), uid: currentUser.id, level: payload.level, quiz_data: payload.quiz, checklist_data: payload.checklist, assessed_at: new Date().toISOString() },
          { onConflict: 'skill_id,uid', ignoreDuplicates: true }
        );
      }
    } catch (e) { /* skip malformed entries */ }
  }

  const glRaw = localStorage.getItem('global_level');
  if (glRaw) {
    try {
      const gl = JSON.parse(glRaw);
      await supabaseClient.from('global_level_assessment').upsert(
        { uid: currentUser.id, level: gl.level, score_data: gl.scores, assessed_at: new Date().toISOString() },
        { onConflict: 'uid', ignoreDuplicates: true }
      );
    } catch (e) {}
  }
}

// ── Sidebar + topbar badge refresh ─────────────────────────────────────────

async function refreshProgressIndicators() {
  let fcMap = {}, laMap = {};

  const user = currentUser;
  if (user) {
    const results = await Promise.all([
      supabaseClient.from('flashcard_progress').select('skill_id, card_states').eq('uid', user.id),
      supabaseClient.from('level_assessment').select('skill_id, level').eq('uid', user.id)
    ]);
    if (results[0].error) console.warn('[progress-store] refreshProgressIndicators fc:', results[0].error.message);
    if (results[1].error) console.warn('[progress-store] refreshProgressIndicators la:', results[1].error.message);
    (results[0].data || []).forEach(function(r) { fcMap[r.skill_id] = r.card_states; });
    (results[1].data || []).forEach(function(r) { laMap[r.skill_id] = r.level; });
  } else {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    keys.forEach(function(k) {
      if (!k) return;
      try {
        if (k.startsWith('fc_')) fcMap[k.slice(3)] = JSON.parse(localStorage.getItem(k));
        else if (k.startsWith('la_')) laMap[k.slice(3)] = JSON.parse(localStorage.getItem(k)).level;
      } catch (e) {}
    });
  }

  document.querySelectorAll('.sb-skill').forEach(function(el) {
    const sid = el.dataset.skillId;
    const fc = fcMap[sid];
    const laLevel = laMap[sid];
    const existing = el.querySelector('.sb-skill-indicators');
    if (existing) existing.remove();
    if (!fc && !laLevel) return;

    const ind = document.createElement('span');
    ind.className = 'sb-skill-indicators';

    if (laLevel) {
      const dot = document.createElement('span');
      dot.className = 'sb-level-dot ' + laLevel;
      ind.appendChild(dot);
    }
    if (fc) {
      const known = (fc.known || []).length;
      const total = known + (fc.review || []).length;
      if (total > 0) {
        const prog = document.createElement('span');
        prog.className = 'sb-fc-progress';
        prog.textContent = known + '/' + total;
        ind.appendChild(prog);
      }
    }
    el.appendChild(ind);
  });

  // Topbar level badge
  let gd = null;
  if (user) {
    const gr = await supabaseClient.from('global_level_assessment').select('level').eq('uid', user.id).maybeSingle();
    if (gr.data) gd = { level: gr.data.level };
  }
  if (!gd) {
    const raw = localStorage.getItem('global_level');
    if (raw) try { gd = JSON.parse(raw); } catch (e) {}
  }

  let badgeEl = document.getElementById('topbar-level-badge');
  if (gd) {
    if (!badgeEl) {
      badgeEl = document.createElement('span');
      badgeEl.id = 'topbar-level-badge';
      const authEl = document.getElementById('topbar-auth');
      if (authEl) authEl.parentNode.insertBefore(badgeEl, authEl);
    }
    const lvlCapital = gd.level.charAt(0).toUpperCase() + gd.level.slice(1);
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
