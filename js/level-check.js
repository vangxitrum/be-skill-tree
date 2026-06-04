// js/level-check.js

var _lcSkillId = null;
var _lcQuestions = [];
var _lcCurrentQ = 0;
var _lcQuizResults = {};
var _lcSkillIdx = 0;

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
  document.getElementById('mobile-bottom-nav').style.display = 'none';
  _lcSkillId = skillId;
  _lcSkillIdx = ALL_SKILLS.findIndex(function(s) { return s.id === skillId; });
  if (_lcSkillIdx < 0) return;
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
  var skill = ALL_SKILLS[_lcSkillIdx];
  var lvlLabel = q.level.charAt(0).toUpperCase() + q.level.slice(1);
  var total = _lcQuestions.length;

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _lcSkillIdx + ')">← Back to skill</button>' +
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
  var skill = ALL_SKILLS[_lcSkillIdx];
  var lvlLabelMap = { junior: 'Junior', middle: 'Middle', senior: 'Senior' };
  var html =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _lcSkillIdx + ')">← Back to skill</button>' +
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
  var skill = ALL_SKILLS[_lcSkillIdx];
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

  try {
    await saveLevelAssessment(_lcSkillId, resultLevel, _lcQuizResults, checklistData);
    await refreshProgressIndicators();
  } catch (e) {
    console.warn('[level-check] could not save assessment:', e);
  }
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
      '<button class="fc-back-btn" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _lcSkillIdx + ')">← Back to skill</button>' +
    '</div>' +
    '<div class="lc-result-wrap">' +
      '<div class="lc-result-verdict">Your level for <strong>' + skill.name + '</strong>: <span class="lc-verdict-level ' + resultLevel + '">' + lvlLabelMap[resultLevel] + '</span></div>' +
      '<div class="lc-result-bars">' + barsHtml + '</div>' +
      '<div class="lc-result-actions">' +
        '<button class="fc-btn fc-btn-retry" onclick="enterLevelCheckMode(\'' + _lcSkillId + '\')">Retake</button>' +
        '<button class="fc-btn fc-btn-back" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _lcSkillIdx + ')">Back to skill</button>' +
      '</div>' +
    '</div>';
}
