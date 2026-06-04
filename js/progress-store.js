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
