# BE Skill Tree — Comments, Thumbs-Up & Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Firebase Auth (GitHub + Email/Password) + Firestore-backed thumbs-up + feedback (stars + suggestion) + Giscus comments widget to the existing static skill tree.

**Architecture:** Firebase 9 compat SDK via CDN. All auth/data logic in `js/firebase.js`. Giscus script injected dynamically in `js/giscus.js`. `app.js` adds community HTML sections to `renderSkill()` and calls Firebase loaders after each render. No build step added.

**Tech Stack:** Vanilla HTML/CSS/JS, Firebase 9 compat (CDN), Cloud Firestore, Firebase Auth (GitHub + Email/Password), Giscus

---

## File Map

| Action | File | Responsibility |
|---|---|---|
| Create | `js/firebase.js` | Firebase init, auth helpers (modal open/close, sign-in, sign-out, topbar update), thumbs-up load/toggle, feedback load/submit |
| Create | `js/giscus.js` | Injects Giscus `<script>` tag into `#sv-comments` per skill navigation |
| Modify | `js/app.js` | Add community HTML to `renderSkill()`, set `window._currentSkillId`, call Firebase loaders and `injectGiscus()` after each render |
| Modify | `css/styles.css` | Styles for auth modal, topbar auth state, thumbs-up row, feedback section, comments container |
| Modify | `index.html` | Firebase CDN scripts, auth modal HTML, topbar auth div, `<script>` tags for firebase.js and giscus.js |

---

## Task 1: Firebase Console Prerequisites

**Files:** none (external setup)

- [ ] **Step 1: Create a Firebase project**

  Go to [console.firebase.google.com](https://console.firebase.google.com) → "Add project" → name it (e.g. `be-skill-tree`) → continue. Disable Google Analytics if not needed.

- [ ] **Step 2: Enable GitHub auth**

  In Firebase Console → Authentication → Sign-in method → GitHub → Enable.
  You need a GitHub OAuth App: go to [github.com/settings/developers](https://github.com/settings/developers) → New OAuth App → set Homepage URL and Callback URL to the value Firebase shows you (e.g. `https://your-project.firebaseapp.com/__/auth/handler`). Copy the Client ID and Secret back into Firebase.

- [ ] **Step 3: Enable Email/Password auth**

  Firebase Console → Authentication → Sign-in method → Email/Password → Enable (first toggle only; no passwordless).

- [ ] **Step 4: Create Firestore database**

  Firebase Console → Firestore Database → Create database → Start in **test mode** (you'll apply real rules in Step 5) → choose a region close to your users.

- [ ] **Step 5: Set Firestore Security Rules**

  Firebase Console → Firestore → Rules tab → paste and publish:

  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /thumbsUp/{skillId} {
        allow read: if true;
        allow write: if request.auth != null;
      }
      match /feedback/{docId} {
        allow read: if true;
        allow write: if request.auth != null
          && docId == request.resource.data.skillId + "__" + request.auth.uid;
      }
    }
  }
  ```

- [ ] **Step 6: Copy Firebase config**

  Firebase Console → Project settings (gear icon) → Your apps → Add app → Web → Register. Copy the `firebaseConfig` object — you'll paste it into `js/firebase.js` in Task 2.

- [ ] **Step 7: Enable GitHub Discussions on your repo + install Giscus**

  On your GitHub repo → Settings → Features → check "Discussions".
  Install the Giscus app: [github.com/apps/giscus](https://github.com/apps/giscus) → configure it on your repo.
  Visit [giscus.app](https://giscus.app) → select your repo → mapping: **specific** → category: General → theme: **dark** → copy `data-repo`, `data-repo-id`, `data-category-id` values. You'll paste them into `js/giscus.js` in Task 6.

---

## Task 2: Create `js/firebase.js`

**Files:**
- Create: `js/firebase.js`

- [ ] **Step 1: Create `js/firebase.js` with full content**

  Replace `YOUR_*` placeholders with values from Firebase Console (Task 1, Step 6).

  ```javascript
  // js/firebase.js
  // Requires Firebase 9 compat CDN scripts loaded before this file (see index.html)

  var FIREBASE_CONFIG = {
    apiKey:            "YOUR_API_KEY",
    authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
    projectId:         "YOUR_PROJECT_ID",
    storageBucket:     "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId:             "YOUR_APP_ID"
  };

  firebase.initializeApp(FIREBASE_CONFIG);

  var auth = firebase.auth();
  var db   = firebase.firestore();

  // ── Auth state ──────────────────────────────────────────────────────────────
  var currentUser = null;

  auth.onAuthStateChanged(function(user) {
    currentUser = user;
    updateTopbarAuth(user);
    var sid = window._currentSkillId;
    if (sid) {
      loadThumbsUp(sid);
      loadUserFeedback(sid);
    }
  });

  // ── Auth modal ──────────────────────────────────────────────────────────────
  function openAuthModal() {
    document.getElementById('auth-backdrop').style.display = 'flex';
    document.getElementById('auth-error').textContent = '';
  }

  function closeAuthModal() {
    document.getElementById('auth-backdrop').style.display = 'none';
  }

  function handleBackdropClick(e) {
    if (e.target === document.getElementById('auth-backdrop')) closeAuthModal();
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeAuthModal();
  });

  // ── GitHub sign-in ──────────────────────────────────────────────────────────
  function handleGithubSignIn() {
    var provider = new firebase.auth.GithubAuthProvider();
    auth.signInWithPopup(provider)
      .then(function() { closeAuthModal(); })
      .catch(function(err) {
        document.getElementById('auth-error').textContent = err.message;
      });
  }

  // ── Email sign-in / sign-up ─────────────────────────────────────────────────
  function handleEmailSignIn(e) {
    e.preventDefault();
    var email    = document.getElementById('auth-email').value;
    var password = document.getElementById('auth-password').value;
    auth.signInWithEmailAndPassword(email, password)
      .then(function() { closeAuthModal(); })
      .catch(function(err) {
        document.getElementById('auth-error').textContent = err.message;
      });
  }

  function handleEmailSignUp() {
    var email    = document.getElementById('auth-email').value;
    var password = document.getElementById('auth-password').value;
    if (!email || !password) {
      document.getElementById('auth-error').textContent = 'Enter email and password first.';
      return;
    }
    auth.createUserWithEmailAndPassword(email, password)
      .then(function() { closeAuthModal(); })
      .catch(function(err) {
        document.getElementById('auth-error').textContent = err.message;
      });
  }

  // ── Sign out ────────────────────────────────────────────────────────────────
  function handleSignOut() {
    auth.signOut();
  }

  // ── Topbar auth UI ──────────────────────────────────────────────────────────
  function updateTopbarAuth(user) {
    var el = document.getElementById('topbar-auth');
    if (!el) return;
    if (user) {
      var name    = user.displayName || user.email || 'User';
      var initial = name.charAt(0).toUpperCase();
      el.innerHTML =
        '<div class="topbar-user">'
        + '<div class="topbar-avatar">' + initial + '</div>'
        + '<span class="topbar-username">' + name + '</span>'
        + '<button class="topbar-signout-btn" onclick="handleSignOut()">Sign out</button>'
        + '</div>';
    } else {
      el.innerHTML = '<button class="topbar-nav-btn" onclick="openAuthModal()">Sign in</button>';
    }
  }

  // ── Thumbs-up ───────────────────────────────────────────────────────────────
  var _thumbsUpUnsub = null;

  function loadThumbsUp(skillId) {
    if (_thumbsUpUnsub) { _thumbsUpUnsub(); _thumbsUpUnsub = null; }
    var ref = db.collection('thumbsUp').doc(skillId);
    _thumbsUpUnsub = ref.onSnapshot(function(doc) {
      var data  = doc.exists ? doc.data() : { count: 0, likedBy: {} };
      var liked = currentUser && data.likedBy && data.likedBy[currentUser.uid];
      var countEl = document.getElementById('sv-thumbsup-count');
      var btn     = document.getElementById('sv-thumbsup-btn');
      if (countEl) countEl.textContent = data.count || 0;
      if (btn) {
        btn.classList.toggle('liked', !!liked);
        btn.disabled = !currentUser;
        btn.title    = currentUser ? '' : 'Sign in to recommend';
      }
    });
  }

  function handleThumbsUp() {
    if (!currentUser) { openAuthModal(); return; }
    var skillId = window._currentSkillId;
    if (!skillId) return;
    var ref = db.collection('thumbsUp').doc(skillId);
    db.runTransaction(function(tx) {
      return tx.get(ref).then(function(doc) {
        var uid = currentUser.uid;
        if (!doc.exists) {
          var newDoc = { count: 1, likedBy: {} };
          newDoc.likedBy[uid] = true;
          tx.set(ref, newDoc);
        } else {
          var d     = doc.data();
          var liked = d.likedBy && d.likedBy[uid];
          var upd   = {};
          upd.count = (d.count || 0) + (liked ? -1 : 1);
          upd['likedBy.' + uid] = liked
            ? firebase.firestore.FieldValue.delete()
            : true;
          tx.update(ref, upd);
        }
      });
    });
  }

  // ── Feedback ────────────────────────────────────────────────────────────────
  var selectedStars = 0;

  function loadFeedbackAggregate(skillId) {
    db.collection('feedback')
      .where('skillId', '==', skillId)
      .get()
      .then(function(snapshot) {
        var total = 0, count = 0;
        snapshot.forEach(function(doc) { total += doc.data().stars; count++; });
        var avgEl = document.getElementById('sv-feedback-avg');
        if (!avgEl) return;
        avgEl.textContent = count > 0
          ? starsText(total / count) + ' ' + (total / count).toFixed(1) + ' (' + count + ' rating' + (count === 1 ? '' : 's') + ')'
          : 'No ratings yet';
      });
  }

  function loadUserFeedback(skillId) {
    if (!currentUser) return;
    var docId = skillId + '__' + currentUser.uid;
    db.collection('feedback').doc(docId).get().then(function(doc) {
      if (!doc.exists) return;
      var data = doc.data();
      setStarRating(data.stars);
      var suggestion = document.getElementById('sv-suggestion');
      if (suggestion) suggestion.value = data.suggestion || '';
    });
  }

  function starsText(avg) {
    var full = Math.round(avg);
    var s = '';
    for (var i = 1; i <= 5; i++) s += i <= full ? '★' : '☆';
    return s;
  }

  function setStarRating(n) {
    selectedStars = n;
    document.querySelectorAll('.sv-star').forEach(function(el) {
      var v = parseInt(el.dataset.star, 10);
      el.textContent = v <= n ? '★' : '☆';
      el.classList.toggle('filled', v <= n);
    });
  }

  function handleStarClick(n) {
    if (!currentUser) { openAuthModal(); return; }
    setStarRating(n);
  }

  function handleFeedbackSubmit() {
    if (!currentUser) { openAuthModal(); return; }
    if (!selectedStars) {
      document.getElementById('sv-feedback-msg').textContent = 'Please select a star rating.';
      return;
    }
    var skillId    = window._currentSkillId;
    var suggestion = (document.getElementById('sv-suggestion').value || '').trim();
    var docId      = skillId + '__' + currentUser.uid;
    db.collection('feedback').doc(docId).set({
      skillId:     skillId,
      uid:         currentUser.uid,
      displayName: currentUser.displayName || currentUser.email || 'Anonymous',
      stars:       selectedStars,
      suggestion:  suggestion,
      createdAt:   firebase.firestore.FieldValue.serverTimestamp()
    }).then(function() {
      var msg = document.getElementById('sv-feedback-msg');
      if (msg) msg.textContent = 'Thank you for your feedback!';
      loadFeedbackAggregate(skillId);
    }).catch(function(err) {
      var msg = document.getElementById('sv-feedback-msg');
      if (msg) msg.textContent = 'Error: ' + err.message;
    });
  }
  ```

- [ ] **Step 2: Verify file exists**

  ```bash
  wc -l js/firebase.js
  ```

  Expected: line count > 100.

---

## Task 3: Update `index.html`

**Files:**
- Modify: `index.html`

Add Firebase CDN scripts, auth modal HTML, topbar auth slot, and script tags for the new JS files.

- [ ] **Step 1: Add Firebase CDN scripts and new `<script>` tags**

  Replace the current closing `</body>` section:

  ```html
  <script>
  const CATS = [];
  </script>
  <script src="data/data.js"></script>
  <script src="data/data2.js"></script>
  <script src="data/data3.js"></script>
  <script src="data/data4.js"></script>
  <script src="data/interviews.js"></script>
  <script src="js/app.js"></script>
  </body>
  </html>
  ```

  With:

  ```html
  <script>
  const CATS = [];
  </script>
  <script src="data/data.js"></script>
  <script src="data/data2.js"></script>
  <script src="data/data3.js"></script>
  <script src="data/data4.js"></script>
  <script src="data/interviews.js"></script>
  <script src="js/app.js"></script>
  <!-- Firebase 9 compat -->
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js"></script>
  <script src="js/firebase.js"></script>
  <script src="js/giscus.js"></script>
  </body>
  </html>
  ```

- [ ] **Step 2: Add auth modal HTML**

  Insert this block just before `<script>` `const CATS = [];` (i.e., as last element inside `<body>` before the scripts block):

  ```html
  <!-- Auth modal -->
  <div class="auth-backdrop" id="auth-backdrop" onclick="handleBackdropClick(event)">
    <div class="auth-modal">
      <button class="auth-close" onclick="closeAuthModal()">×</button>
      <p class="auth-title">Sign in to BE Skill Tree</p>
      <button class="auth-github-btn" onclick="handleGithubSignIn()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        Continue with GitHub
      </button>
      <div class="auth-divider"><span>or</span></div>
      <form id="auth-email-form" onsubmit="handleEmailSignIn(event)">
        <input class="auth-input" type="email" id="auth-email" placeholder="Email" autocomplete="email" required>
        <input class="auth-input" type="password" id="auth-password" placeholder="Password" autocomplete="current-password" required>
        <div class="auth-email-btns">
          <button type="submit" class="auth-submit-btn">Sign in</button>
          <button type="button" class="auth-create-btn" onclick="handleEmailSignUp()">Create account</button>
        </div>
        <p class="auth-error" id="auth-error"></p>
      </form>
    </div>
  </div>
  ```

- [ ] **Step 3: Add topbar auth slot**

  In the topbar section, find:

  ```html
    <div class="topbar-right">
      <span class="topbar-counter" id="tb-counter">1 / 1</span>
  ```

  Replace with:

  ```html
    <div class="topbar-right">
      <div class="topbar-auth" id="topbar-auth">
        <button class="topbar-nav-btn" onclick="openAuthModal()">Sign in</button>
      </div>
      <span class="topbar-counter" id="tb-counter">1 / 1</span>
  ```

- [ ] **Step 4: Verify structure**

  ```bash
  grep -n "auth-backdrop\|topbar-auth\|firebase-app-compat\|firebase.js\|giscus.js" index.html
  ```

  Expected: lines for all five matches.

---

## Task 4: Add community CSS to `css/styles.css`

**Files:**
- Modify: `css/styles.css`

Append the following block to the **end** of `css/styles.css`:

- [ ] **Step 1: Append community styles**

  ```css
  /* ── Auth modal ─────────────────────────────────────── */
  .auth-backdrop{position:fixed;inset:0;z-index:200;background:rgba(20,20,19,.7);display:none;align-items:center;justify-content:center}
  .auth-modal{background:var(--dark-el);border-radius:12px;padding:32px;width:360px;max-width:calc(100vw - 32px);position:relative}
  .auth-close{position:absolute;top:16px;right:16px;background:none;border:none;color:var(--on-dark-soft);font-size:20px;cursor:pointer;line-height:1;padding:2px 6px}
  .auth-close:hover{color:var(--on-dark)}
  .auth-title{font-size:16px;font-weight:500;color:var(--on-dark);margin-bottom:20px}
  .auth-github-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;background:var(--primary);color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;font-family:var(--sans);transition:background .15s}
  .auth-github-btn:hover{background:var(--primary-active)}
  .auth-divider{display:flex;align-items:center;gap:12px;margin:16px 0;color:var(--on-dark-soft);font-size:12px}
  .auth-divider::before,.auth-divider::after{content:'';flex:1;height:1px;background:#2a2825}
  #auth-email-form{display:flex;flex-direction:column;gap:8px}
  .auth-input{background:var(--dark);color:var(--on-dark);border:1px solid #2a2825;border-radius:8px;padding:9px 12px;font-size:14px;font-family:var(--sans);outline:none;transition:border-color .15s}
  .auth-input:focus{border-color:var(--primary)}
  .auth-email-btns{display:flex;gap:8px;margin-top:4px}
  .auth-submit-btn{flex:1;padding:9px 16px;background:var(--primary);color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;font-family:var(--sans);transition:background .15s}
  .auth-submit-btn:hover{background:var(--primary-active)}
  .auth-create-btn{flex:1;padding:9px 16px;background:var(--dark);color:var(--on-dark-soft);border:1px solid #2a2825;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;font-family:var(--sans);transition:background .15s,color .15s}
  .auth-create-btn:hover{background:#2a2825;color:var(--on-dark)}
  .auth-error{font-size:12px;color:#c64545;min-height:16px;margin-top:4px}

  /* ── Topbar auth ────────────────────────────────────── */
  .topbar-auth{display:flex;align-items:center}
  .topbar-user{display:flex;align-items:center;gap:8px}
  .topbar-avatar{width:28px;height:28px;border-radius:50%;background:var(--primary);color:#fff;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .topbar-username{font-size:13px;color:var(--body);font-weight:500;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .topbar-signout-btn{font-size:12px;color:var(--muted);background:none;border:none;cursor:pointer;font-family:var(--sans);padding:0;transition:color .15s}
  .topbar-signout-btn:hover{color:var(--ink)}

  /* ── Thumbs-up ──────────────────────────────────────── */
  .sv-thumbsup{display:flex;align-items:center;gap:12px;padding:20px 0;border-top:1px solid var(--hairline);margin-bottom:0}
  .sv-thumbsup-count{font-family:var(--mono);font-size:20px;font-weight:500;color:var(--ink)}
  .sv-thumbsup-label{font-size:14px;color:var(--muted);flex:1}
  .sv-thumbsup-btn{display:flex;align-items:center;gap:6px;padding:8px 16px;border:1px solid var(--hairline);border-radius:8px;background:transparent;color:var(--muted);font-size:13px;font-weight:500;cursor:pointer;font-family:var(--sans);transition:background .15s,border-color .15s,color .15s}
  .sv-thumbsup-btn:hover:not(:disabled){background:var(--surface-card);border-color:var(--surface-cream);color:var(--ink)}
  .sv-thumbsup-btn.liked{background:rgba(204,120,92,.1);border-color:var(--primary);color:var(--primary)}
  .sv-thumbsup-btn:disabled{opacity:.5;cursor:not-allowed}

  /* ── Feedback ───────────────────────────────────────── */
  .sv-feedback-wrap{margin:0 0 24px}
  .sv-feedback-block{border:1px solid var(--hairline);border-radius:12px;overflow:hidden}
  .sv-feedback-header{display:flex;align-items:center;gap:12px;padding:14px 20px;cursor:pointer;user-select:none;background:var(--surface-card)}
  .sv-feedback-label-text{font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted)}
  .sv-feedback-avg{font-size:13px;color:var(--body);flex:1}
  .sv-feedback-chevron{width:14px;height:14px;color:var(--muted);transition:transform .2s}
  .sv-feedback-block.collapsed .sv-feedback-chevron{transform:rotate(-90deg)}
  .sv-feedback-block.collapsed .sv-feedback-body{display:none}
  .sv-feedback-body{padding:24px 24px 20px;background:var(--canvas);display:flex;flex-direction:column;gap:12px}
  .sv-stars-row{display:flex;align-items:center;gap:10px}
  .sv-stars-prompt{font-size:13px;color:var(--muted)}
  .sv-stars{display:flex;gap:4px}
  .sv-star{font-size:22px;cursor:pointer;color:var(--muted-soft);transition:color .1s,transform .1s;user-select:none}
  .sv-star:hover,.sv-star.filled{color:var(--amber)}
  .sv-star:hover{transform:scale(1.15)}
  .sv-suggestion{width:100%;background:var(--canvas);color:var(--body);border:1px solid var(--hairline);border-radius:8px;padding:10px 12px;font-size:14px;font-family:var(--sans);line-height:1.55;resize:vertical;outline:none;transition:border-color .15s}
  .sv-suggestion:focus{border-color:var(--primary)}
  .sv-feedback-submit-btn{align-self:flex-start;padding:9px 20px;background:var(--primary);color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;font-family:var(--sans);transition:background .15s}
  .sv-feedback-submit-btn:hover{background:var(--primary-active)}
  .sv-feedback-msg{font-size:12px;color:var(--muted);min-height:16px}

  /* ── Comments (Giscus) ──────────────────────────────── */
  .sv-comments-wrap{margin-bottom:32px}
  .sv-comments-header{font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);padding:20px 0 12px;border-top:1px solid var(--hairline)}
  #sv-comments{min-height:80px}
  .giscus,.giscus-frame{width:100%!important}
  ```

- [ ] **Step 2: Verify the new classes are present**

  ```bash
  grep -c "auth-backdrop\|sv-thumbsup\|sv-feedback\|sv-star\|sv-comments" css/styles.css
  ```

  Expected: a count ≥ 5.

---

## Task 5: Update `js/app.js` — community sections in `renderSkill()`

**Files:**
- Modify: `js/app.js`

- [ ] **Step 1: Add community HTML to `renderSkill()`**

  In `js/app.js`, find the line inside `renderSkill()` that sets `document.getElementById('skill-view').innerHTML`. The template string ends just before that line closes. Find the section:

  ```javascript
      <div class="sv-bottom-nav">
  ```

  Insert the following community HTML block **before** `<div class="sv-bottom-nav">`:

  ```javascript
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
  ```

- [ ] **Step 2: Wire Firebase loaders after innerHTML is set**

  In `renderSkill()`, find the line immediately after `document.getElementById('skill-view').innerHTML = \`...\`;` (i.e. the closing backtick + semicolon). Add these lines right after it:

  ```javascript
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
  ```

- [ ] **Step 3: Verify the additions compile (no syntax errors)**

  ```bash
  node --check js/app.js 2>&1
  ```

  Expected: no output (means no syntax error).

---

## Task 6: Create `js/giscus.js` + update `index.html`

**Files:**
- Create: `js/giscus.js`

- [ ] **Step 1: Create `js/giscus.js`**

  Replace `YOUR_*` placeholders with values from [giscus.app](https://giscus.app) (Task 1, Step 7).

  ```javascript
  // js/giscus.js
  // Fill in from giscus.app after enabling GitHub Discussions on your repo

  var GISCUS_REPO        = 'YOUR_GITHUB_USERNAME/YOUR_REPO_NAME';
  var GISCUS_REPO_ID     = 'YOUR_REPO_ID';
  var GISCUS_CATEGORY_ID = 'YOUR_CATEGORY_ID';

  function injectGiscus(skillId) {
    var container = document.getElementById('sv-comments');
    if (!container) return;

    // Remove any previous Giscus instance (iframe + script)
    container.innerHTML = '';

    var script = document.createElement('script');
    script.src                          = 'https://giscus.app/client.js';
    script.setAttribute('data-repo',              GISCUS_REPO);
    script.setAttribute('data-repo-id',           GISCUS_REPO_ID);
    script.setAttribute('data-category-id',       GISCUS_CATEGORY_ID);
    script.setAttribute('data-mapping',           'specific');
    script.setAttribute('data-term',              skillId);
    script.setAttribute('data-strict',            '1');
    script.setAttribute('data-reactions-enabled', '0');
    script.setAttribute('data-emit-metadata',     '0');
    script.setAttribute('data-input-position',    'top');
    script.setAttribute('data-theme',             'dark');
    script.setAttribute('data-lang',              'en');
    script.setAttribute('data-loading',           'lazy');
    script.crossOrigin = 'anonymous';
    script.async       = true;

    container.appendChild(script);
  }
  ```

- [ ] **Step 2: Verify `js/giscus.js` exists**

  ```bash
  grep -n "injectGiscus\|GISCUS_REPO" js/giscus.js
  ```

  Expected: both names appear.

---

## Task 7: End-to-End Verification

**Files:** none

- [ ] **Step 1: Start local server**

  ```bash
  cd /home/tuan/personal/be-skills && python3 -m http.server 8080
  ```

  Open `http://localhost:8080` in a browser.

- [ ] **Step 2: Verify auth modal**

  - "Sign in" button appears in topbar (right side, before the counter)
  - Clicking "Sign in" opens the dark modal
  - Modal shows "Continue with GitHub" (coral button) + email/password form below
  - Pressing Escape closes the modal
  - Clicking the backdrop (outside the card) closes the modal
  - GitHub sign-in flow works (popup opens, auth completes, modal closes, topbar shows initial + name + "Sign out")
  - Email sign-in works with a valid account; "Create account" creates a new Firebase user
  - "Sign out" signs the user out and topbar reverts to "Sign in"

- [ ] **Step 3: Verify thumbs-up**

  - When signed out: "👍 Helpful" button is disabled (grayed out), cursor is not-allowed, tooltip says "Sign in to recommend"
  - When signed in: button is enabled; clicking it increments the count and button turns coral (liked state)
  - Clicking again decrements count and button returns to unlit state
  - Count persists across page refresh (read from Firestore)
  - Navigate to a different skill and back — each skill has its own independent count

- [ ] **Step 4: Verify feedback**

  - Feedback section is collapsed by default, showing "Feedback" label + aggregate rating in header
  - Clicking header toggles open/closed
  - When signed out: clicking a star opens the auth modal
  - When signed in: stars are clickable; hovered star and all below it glow amber; clicked star sets rating
  - Typing in suggestion textarea works
  - Clicking "Submit feedback" saves to Firestore and shows "Thank you for your feedback!"
  - Navigate away and back to the same skill: your previous rating + suggestion are restored (loaded from Firestore)
  - Aggregate rating in header updates after submission

- [ ] **Step 5: Verify Giscus comments**

  - Bottom of skill view shows "Discussion" label + Giscus iframe
  - Giscus widget loads with "dark" theme
  - Navigating to a different skill replaces the Giscus widget with the correct thread for that skill
  - (Note: Giscus requires the GitHub Discussions values to be filled in `js/giscus.js` — widget shows an error until then)

- [ ] **Step 6: Commit**

  ```bash
  git add js/firebase.js js/giscus.js js/app.js css/styles.css index.html
  git commit -m "$(cat <<'EOF'
  feat: add thumbs-up, feedback, and Giscus comments

  Firebase Auth (GitHub + email/password) gates thumbs-up and star ratings.
  Firestore stores per-skill thumbs-up counts and per-user feedback (stars +
  suggestion text). Giscus embeds GitHub Discussions threads per skill for
  community comments.

  Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
  EOF
  )"
  ```

---

## Configuration Checklist (before deploying to Vercel)

- [ ] `js/firebase.js` — all `YOUR_*` placeholders replaced with real Firebase config values
- [ ] `js/giscus.js` — all `YOUR_*` placeholders replaced with real Giscus values
- [ ] Firebase Auth: GitHub OAuth + Email/Password enabled
- [ ] Firestore: database created, security rules published
- [ ] GitHub Discussions: enabled on repo, Giscus app installed
