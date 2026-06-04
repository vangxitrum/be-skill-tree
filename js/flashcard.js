// js/flashcard.js

var _fcSkillId = null;
var _fcSkillIdx = 0;
var _fcLoading = false;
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
  if (_fcLoading) return;
  _fcLoading = true;
  document.getElementById('mobile-bottom-nav').style.display = 'none';
  try {
    _fcSkillId = skillId;
    var skill = ALL_SKILLS.find(function(s) { return s.id === skillId; });
    if (!skill) return;

    _fcSkillIdx = ALL_SKILLS.findIndex(function(s) { return s.id === skillId; });
    if (_fcSkillIdx < 0) return;

    _fcCards = _fcBuildCards(skill);
    var saved = null;
    try {
      saved = await loadFlashcardProgress(skillId);
    } catch (e) {
      console.warn('[flashcard] could not load progress:', e);
    }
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
  } finally {
    _fcLoading = false;
  }
}

function _fcRenderCard() {
  var card = _fcQueue[_fcCurrentCard];
  var skill = ALL_SKILLS.find(function(s) { return s.id === _fcSkillId; });
  var lvlLabel = card.level.charAt(0).toUpperCase() + card.level.slice(1);

  document.getElementById('skill-view').innerHTML =
    '<div class="fc-header">' +
      '<button class="fc-back-btn" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _fcSkillIdx + ')">← Back to skill</button>' +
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

  try {
    await saveFlashcardProgress(_fcSkillId, _fcStates);
    await refreshProgressIndicators();
  } catch (e) {
    console.warn('[flashcard] could not save progress:', e);
  }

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
        '<button class="fc-btn fc-btn-back" onclick="document.getElementById(\'mobile-bottom-nav\').style.display=\'\';goTo(' + _fcSkillIdx + ')">Back to skill</button>' +
      '</div>' +
    '</div>';
}
