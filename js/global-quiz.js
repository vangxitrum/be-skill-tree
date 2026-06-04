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
  document.getElementById('mobile-bottom-nav').style.display = 'none';
  var buckets = _gqBuildPool();
  _gqQuestions = [].concat(
    _gqSample(buckets.junior, 8),
    _gqSample(buckets.middle, 8),
    _gqSample(buckets.senior, 4)
  );
  _gqQuestions = _gqSample(_gqQuestions, _gqQuestions.length);
  _gqCurrentQ = 0;
  _gqResults = [];

  if (_gqQuestions.length === 0) {
    document.getElementById('mobile-bottom-nav').style.display = '';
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
      '<button class="fc-back-btn" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';renderSkill()">← Exit quiz</button>' +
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

  try {
    await saveGlobalLevel(resultLevel, { levelScores: levelScores, catScores: catScores });
    await refreshProgressIndicators();
  } catch (e) {
    console.warn('[global-quiz] could not save result:', e);
  }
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
        (weakSkill ? '<button class="fc-btn fc-btn-back" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goToId(\'' + weakSkill.id + '\')">Study weak areas</button>' : '') +
      '</div>' +
    '</div>';
}
