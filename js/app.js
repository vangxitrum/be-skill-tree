// Flatten all skills into an ordered array
const ALL_SKILLS = [];
CATS.forEach(cat => {
  cat.skills.forEach(skill => {
    ALL_SKILLS.push({ ...skill, catId: cat.id, catTitle: cat.title, catIcon: cat.icon });
  });
});

let currentIdx = 0;
let activeLevel = 'all';

// ── Sidebar render ──────────────────────────────────
function buildSidebar() {
  const nav = document.getElementById('sb-nav');
  nav.innerHTML = CATS.map((cat, ci) => {
    const skills = cat.skills.map((skill, si) => {
      const isLast = si === cat.skills.length - 1;
      const tree = isLast ? '└─' : '├─';
      return `<div class="sb-skill" data-skill-id="${skill.id}" onclick="goToId('${skill.id}')">
        <span class="sb-skill-tree">${tree}</span>
        <span class="sb-skill-name">${skill.name}</span>
      </div>`;
    }).join('');
    return `<div class="sb-cat" id="sbcat-${cat.id}">
      <div class="sb-cat-header" onclick="toggleCat('${cat.id}')">
        <span class="sb-cat-num">${String(ci+1).padStart(2,'0')}</span>
        <span class="sb-cat-icon">${cat.icon}</span>
        <span class="sb-cat-name">${cat.title}</span>
        <span class="sb-cat-count">${cat.skills.length}</span>
        <svg class="sb-cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
      <div class="sb-skills">${skills}</div>
    </div>`;
  }).join('');
}

function toggleCat(id) {
  document.getElementById('sbcat-' + id).classList.toggle('closed');
}

// ── Navigation ──────────────────────────────────────
function navigate(delta) {
  goTo(currentIdx + delta);
}

function goToId(skillId) {
  const idx = ALL_SKILLS.findIndex(s => s.id === skillId);
  if (idx >= 0) goTo(idx);
}

function goTo(idx) {
  if (idx < 0 || idx >= ALL_SKILLS.length) return;
  currentIdx = idx;
  closeSidebar();
  renderSkill();
  updateSidebar();
  updateTopbar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateSidebar() {
  document.querySelectorAll('.sb-skill').forEach(el => el.classList.remove('active'));
  const active = document.querySelector(`.sb-skill[data-skill-id="${ALL_SKILLS[currentIdx].id}"]`);
  if (active) {
    active.classList.add('active');
    active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // Ensure the parent category is open
    const catEl = active.closest('.sb-cat');
    if (catEl) catEl.classList.remove('closed');
  }
  applyLevelFilter();
}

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

// ── Skill render ────────────────────────────────────
const LEVEL_META = {
  junior: { label: 'Junior',  sublabel: '0 – 2 years',  cls: 'junior' },
  middle: { label: 'Middle',  sublabel: '2 – 5 years',  cls: 'middle' },
  senior: { label: 'Senior',  sublabel: '5+ years',     cls: 'senior' },
};

function renderSkill() {
  const skill = ALL_SKILLS[currentIdx];
  const prev  = currentIdx > 0 ? ALL_SKILLS[currentIdx - 1] : null;
  const next  = currentIdx < ALL_SKILLS.length - 1 ? ALL_SKILLS[currentIdx + 1] : null;

  const levelsHtml = ['junior','middle','senior'].map(lvl => {
    const items = skill[lvl] || [];
    const meta  = LEVEL_META[lvl];
    const open  = activeLevel === 'all' || activeLevel === lvl;
    const dim   = activeLevel !== 'all' && activeLevel !== lvl;
    const listHtml = items.length
      ? `<ul class="ls-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>`
      : `<p class="ls-empty">Not typically required at this level.</p>`;
    return `<div class="level-section ${meta.cls} ${open ? '' : 'collapsed'}" style="${dim ? 'opacity:.4' : ''}">
      <div class="ls-header ${meta.cls}" onclick="this.closest('.level-section').classList.toggle('collapsed')">
        <span class="ls-dot"></span>
        <span class="ls-label">${meta.label}</span>
        <span class="ls-sublabel">${meta.sublabel}</span>
        <span class="ls-count">${items.length} skills</span>
        <svg class="ls-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
      <div class="ls-body">${listHtml}</div>
    </div>`;
  }).join('');

  var iqData = (typeof INTERVIEWS !== 'undefined' && INTERVIEWS[skill.id]) || null;
  var interviewHtml = '';
  if (iqData) {
    var IQ_LEVELS = [
      {key:'junior', label:'Junior',  sub:'0 – 2 yrs'},
      {key:'middle', label:'Middle',  sub:'2 – 5 yrs'},
      {key:'senior', label:'Senior',  sub:'5+ yrs'},
    ];
    var totalQs = 0;
    var levelRows = IQ_LEVELS.map(function(lv) {
      var qs = iqData[lv.key] || [];
      totalQs += qs.length;
      var dimmed = (activeLevel !== 'all' && activeLevel !== lv.key) ? ' dimmed' : '';
      var listHtml = qs.length
        ? '<ul class="sv-interview-list">' + qs.map(function(item) {
            var text = typeof item === 'string' ? item : item.q;
            var hint = (typeof item === 'object' && item.hint)
              ? '<span class="sv-iq-hint">' + item.hint + '</span>'
              : '';
            return '<li>' + text + hint + '</li>';
          }).join('') + '</ul>'
        : '<p class="sv-iq-empty">No questions at this level.</p>';
      return '<div class="sv-iq-level ' + lv.key + ' collapsed' + dimmed + '">'
        + '<div class="sv-iq-level-header" onclick="this.closest(\'.sv-iq-level\').classList.toggle(\'collapsed\')">'
        + '<span class="sv-iq-dot"></span>'
        + '<span class="sv-iq-level-label">' + lv.label + '</span>'
        + '<span class="sv-iq-sublabel">' + lv.sub + '</span>'
        + '<span class="sv-iq-count">' + qs.length + ' q</span>'
        + '<svg class="sv-iq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>'
        + '</div>'
        + '<div class="sv-iq-list-wrap">' + listHtml + '</div>'
        + '</div>';
    }).join('');
    interviewHtml = '<div class="sv-interview">'
      + '<div class="sv-interview-block collapsed">'
      + '<div class="sv-interview-header" onclick="this.closest(\'.sv-interview-block\').classList.toggle(\'collapsed\')">'
      + '<span class="sv-interview-label">Interview Questions</span>'
      + '<span class="sv-interview-count">' + totalQs + ' questions</span>'
      + '<svg class="sv-interview-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>'
      + '</div>'
      + '<div class="sv-interview-body">' + levelRows + '</div>'
      + '</div></div>';
  }

  const examplesHtml = (skill.examples && skill.examples.length)
    ? `<div class="sv-examples-title">In Practice</div>
       <div class="sv-examples">${skill.examples.map(ex => `
         <div class="example-block">
           <div class="example-header">
             <div class="example-dots"><span></span><span></span><span></span></div>
             <span class="example-title">${ex.title}</span>
             <span class="example-lang">${ex.lang}</span>
           </div>
           <div class="example-code">${ex.code}</div>
           ${ex.note ? `<div class="example-note">${ex.note}</div>` : ''}
         </div>`).join('')}</div>`
    : '';

  const insightHtml = skill.insight
    ? `<div class="sv-insight">
        <div class="sv-insight-label">Core insight</div>
        <div class="sv-insight-text">${skill.insight}</div>
       </div>`
    : '';

  const bpHtml = (skill.bestPractices && skill.bestPractices.length)
    ? `<div class="sv-bp-title">Best Practices</div>
       <div class="sv-bp-grid">${skill.bestPractices.map(bp => `
         <div class="bp-item ${bp.type}">
           <span class="bp-icon ${bp.type}">${bp.type==='do'?'✓ DO':bp.type==='dont'?'✗ DON\'T':'⚠ WATCH OUT'}</span>
           ${bp.text}
         </div>`).join('')}</div>`
    : '';

  document.getElementById('skill-view').innerHTML = `
    <div class="sv-eyebrow"><span class="sv-dot"></span>${skill.catIcon} ${skill.catTitle}</div>
    <h1 class="sv-title">${skill.name}</h1>
    <p class="sv-desc">${skill.desc}</p>
    <div class="sv-actions">
      <button class="sv-action-btn" onclick="enterFlashcardMode('${skill.id}')">📇 Flashcard (${['junior','middle','senior'].reduce((n,l)=>n+(skill[l]||[]).length,0)})</button>
      <button class="sv-action-btn" onclick="enterLevelCheckMode('${skill.id}')">🎯 Check my level</button>
    </div>
    ${insightHtml}
    <div class="sv-levels">${levelsHtml}</div>
    ${bpHtml}
    ${examplesHtml}
    ${interviewHtml}
    <div class="sv-thumbsup">
      <span class="sv-thumbsup-count" id="sv-thumbsup-count">—</span>
      <span class="sv-thumbsup-label"> people found this useful</span>
      <button class="sv-thumbsup-btn" id="sv-thumbsup-btn" onclick="handleThumbsUp()" disabled title="Sign in to recommend">👍 Helpful</button>
    </div>
    <div class="sv-feedback-wrap">
      <div class="sv-feedback-block collapsed" id="sv-feedback-block">
        <div class="sv-feedback-header" onclick="document.getElementById('sv-feedback-block').classList.toggle('collapsed')">
          <span class="sv-feedback-label-text">Feedback</span>
          <span class="sv-feedback-avg" id="sv-feedback-avg">Loading…</span>
          <svg class="sv-feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
        <div class="sv-feedback-body">
          <div class="sv-stars-row">
            <span class="sv-stars-prompt">Your rating:</span>
            <div class="sv-stars">
              <span class="sv-star" data-star="1" onclick="handleStarClick(1)">☆</span>
              <span class="sv-star" data-star="2" onclick="handleStarClick(2)">☆</span>
              <span class="sv-star" data-star="3" onclick="handleStarClick(3)">☆</span>
              <span class="sv-star" data-star="4" onclick="handleStarClick(4)">☆</span>
              <span class="sv-star" data-star="5" onclick="handleStarClick(5)">☆</span>
            </div>
          </div>
          <textarea class="sv-suggestion" id="sv-suggestion" placeholder="Suggest an improvement (optional)" rows="3"></textarea>
          <button class="sv-feedback-submit-btn" onclick="handleFeedbackSubmit()">Submit feedback</button>
          <p class="sv-feedback-msg" id="sv-feedback-msg"></p>
        </div>
      </div>
    </div>
    <div class="sv-comments-wrap">
      <div class="sv-comments-header">Discussion</div>
      <div id="sv-comments"></div>
    </div>
    <div class="sv-bottom-nav">
      <a class="sv-nav-btn ${prev ? '' : 'disabled'}" onclick="${prev ? `goTo(${currentIdx-1})` : ''}">
        <span class="sv-nav-direction">← Previous</span>
        <span class="sv-nav-name">${prev ? prev.name : '—'}</span>
      </a>
      <span class="sv-pos">${currentIdx + 1} of ${ALL_SKILLS.length}</span>
      <a class="sv-nav-btn next ${next ? '' : 'disabled'}" onclick="${next ? `goTo(${currentIdx+1})` : ''}">
        <span class="sv-nav-direction">Next →</span>
        <span class="sv-nav-name">${next ? next.name : '—'}</span>
      </a>
    </div>`;

  window._currentSkillId = skill.id;
  selectedStars = 0;
  if (typeof loadThumbsUp === 'function') {
    loadThumbsUp(skill.id);
    loadFeedbackAggregate(skill.id);
    loadUserFeedback(skill.id);
  }
  if (typeof injectGiscus === 'function') {
    injectGiscus(skill.id);
  }
}

// ── Level filter ────────────────────────────────────
function applyLevelFilter() {
  document.querySelectorAll('.sb-skill').forEach(el => {
    const skillId = el.dataset.skillId;
    const skill   = ALL_SKILLS.find(s => s.id === skillId);
    if (!skill) return;
    const match = activeLevel === 'all' || skill.levels.includes(activeLevel);
    el.classList.toggle('dimmed', !match);
  });
}

document.querySelectorAll('.sb-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sb-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeLevel = btn.dataset.level;
    renderSkill();
    applyLevelFilter();
  });
});

// ── Keyboard navigation ──────────────────────────────
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'ArrowLeft'  || e.key === 'k') navigate(-1);
  if (e.key === 'ArrowRight' || e.key === 'j') navigate(1);
});

// ── Init ────────────────────────────────────────────
buildSidebar();
if (typeof refreshProgressIndicators === 'function') refreshProgressIndicators();
goTo(0);

// ── Search ──────────────────────────────────────────
var searchQuery = '';

var searchInput = document.getElementById('sb-search-input');
var searchClear = document.getElementById('sb-search-clear');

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

// ── Sidebar toggle ──────────────────────────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const open = sidebar.classList.toggle('open');
  backdrop.classList.toggle('visible', open);
  document.body.classList.toggle('sidebar-open', open);
  document.querySelector('.topbar-hamburger').setAttribute('aria-expanded', String(open));
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-backdrop').classList.remove('visible');
  document.body.classList.remove('sidebar-open');
}
