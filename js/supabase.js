// js/supabase.js
// Requires Supabase JS v2 UMD bundle loaded before this file (see index.html)

var SUPABASE_URL = "https://dxxljcnszoxeuinpikrf.supabase.co"; // e.g. https://xyzxyz.supabase.co
var SUPABASE_ANON_KEY = "sb_publishable_ZTmGfEFdCJPQo1azmOP2cg_kYyM4odA"; // public anon key from project settings

var supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);

// ── Auth state ──────────────────────────────────────────────────────────────
var currentUser = null;

supabaseClient.auth.onAuthStateChange(function (event, session) {
  currentUser = session ? session.user : null;
  updateTopbarAuth(currentUser);
  var sid = window._currentSkillId;
  if (sid) {
    loadThumbsUp(sid);
    loadUserFeedback(sid);
  }
});

// Seed initial session on page load
supabaseClient.auth.getSession().then(function (result) {
  var session = result.data.session;
  currentUser = session ? session.user : null;
  updateTopbarAuth(currentUser);
});

// ── Auth modal ──────────────────────────────────────────────────────────────
function openAuthModal() {
  document.getElementById("auth-backdrop").style.display = "flex";
  var errEl = document.getElementById("auth-error");
  errEl.style.color = "#c64545";
  errEl.textContent = "";
}

function closeAuthModal() {
  document.getElementById("auth-backdrop").style.display = "none";
}

function handleBackdropClick(e) {
  if (e.target === document.getElementById("auth-backdrop")) closeAuthModal();
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeAuthModal();
});

// ── GitHub sign-in (redirect flow) ─────────────────────────────────────────
function handleGithubSignIn() {
  supabaseClient.auth
    .signInWithOAuth({
      provider: "github",
      options: { redirectTo: (typeof SITE_URL !== 'undefined' ? SITE_URL : window.location.origin) },
    })
    .then(function (result) {
      if (result.error) {
        document.getElementById("auth-error").textContent =
          result.error.message;
      }
    });
}

// ── Email sign-in / sign-up ─────────────────────────────────────────────────
function handleEmailSignIn(e) {
  e.preventDefault();
  var email = document.getElementById("auth-email").value;
  var password = document.getElementById("auth-password").value;
  supabaseClient.auth
    .signInWithPassword({ email: email, password: password })
    .then(function (result) {
      if (result.error) {
        document.getElementById("auth-error").textContent =
          result.error.message;
        return;
      }
      closeAuthModal();
    });
}

function handleEmailSignUp() {
  var email = document.getElementById("auth-email").value;
  var password = document.getElementById("auth-password").value;
  if (!email || !password) {
    document.getElementById("auth-error").textContent =
      "Enter email and password first.";
    return;
  }
  supabaseClient.auth
    .signUp({ email: email, password: password })
    .then(function (result) {
      if (result.error) {
        document.getElementById("auth-error").textContent =
          result.error.message;
        return;
      }
      var errEl = document.getElementById("auth-error");
      errEl.style.color = "var(--teal)";
      errEl.textContent = "Check your email to confirm your account.";
    });
}

// ── Sign out ────────────────────────────────────────────────────────────────
function handleSignOut() {
  supabaseClient.auth.signOut();
}

// ── Topbar auth UI ──────────────────────────────────────────────────────────
function updateTopbarAuth(user) {
  var el = document.getElementById("topbar-auth");
  if (!el) return;
  if (user) {
    var meta = user.user_metadata || {};
    var name = meta.full_name || meta.user_name || user.email || "User";
    var initial = name.charAt(0).toUpperCase();
    el.innerHTML =
      '<div class="topbar-user">' +
      '<div class="topbar-avatar">' +
      initial +
      "</div>" +
      '<span class="topbar-username">' +
      name +
      "</span>" +
      '<button class="topbar-signout-btn" onclick="handleSignOut()">Sign out</button>' +
      "</div>";
  } else {
    el.innerHTML =
      '<button class="topbar-nav-btn" onclick="openAuthModal()">Sign in</button>';
  }
}

// ── Thumbs-up ───────────────────────────────────────────────────────────────
function loadThumbsUp(skillId) {
  supabaseClient
    .from("thumbs_up")
    .select("uid")
    .eq("skill_id", skillId)
    .then(function (result) {
      var rows = result.data || [];
      var count = rows.length;
      var liked =
        currentUser &&
        rows.some(function (r) {
          return r.uid === currentUser.id;
        });
      var countEl = document.getElementById("sv-thumbsup-count");
      var btn = document.getElementById("sv-thumbsup-btn");
      if (countEl) countEl.textContent = count;
      if (btn) {
        btn.classList.toggle("liked", liked);
        btn.disabled = !currentUser;
        btn.title = currentUser ? "" : "Sign in to recommend";
      }
    });
}

function handleThumbsUp() {
  if (!currentUser) {
    openAuthModal();
    return;
  }
  var skillId = window._currentSkillId;
  if (!skillId) return;
  var btn = document.getElementById("sv-thumbsup-btn");
  var isLiked = btn && btn.classList.contains("liked");
  if (isLiked) {
    supabaseClient
      .from("thumbs_up")
      .delete()
      .eq("skill_id", skillId)
      .eq("uid", currentUser.id)
      .then(function () {
        loadThumbsUp(skillId);
      });
  } else {
    supabaseClient
      .from("thumbs_up")
      .insert({ skill_id: skillId, uid: currentUser.id })
      .then(function () {
        loadThumbsUp(skillId);
      });
  }
}

// ── Feedback ────────────────────────────────────────────────────────────────
var selectedStars = 0;

function loadFeedbackAggregate(skillId) {
  supabaseClient
    .from("feedback")
    .select("stars")
    .eq("skill_id", skillId)
    .then(function (result) {
      var rows = result.data || [];
      var count = rows.length;
      var total = rows.reduce(function (sum, r) {
        return sum + r.stars;
      }, 0);
      var avgEl = document.getElementById("sv-feedback-avg");
      if (!avgEl) return;
      avgEl.textContent =
        count > 0
          ? starsText(total / count) +
            " " +
            (total / count).toFixed(1) +
            " (" +
            count +
            " rating" +
            (count === 1 ? "" : "s") +
            ")"
          : "No ratings yet";
    });
}

function loadUserFeedback(skillId) {
  if (!currentUser) return;
  supabaseClient
    .from("feedback")
    .select("stars, suggestion")
    .eq("skill_id", skillId)
    .eq("uid", currentUser.id)
    .maybeSingle()
    .then(function (result) {
      if (!result.data) return;
      setStarRating(result.data.stars);
      var suggestion = document.getElementById("sv-suggestion");
      if (suggestion) suggestion.value = result.data.suggestion || "";
    });
}

function starsText(avg) {
  var full = Math.round(avg);
  var s = "";
  for (var i = 1; i <= 5; i++) s += i <= full ? "★" : "☆";
  return s;
}

function setStarRating(n) {
  selectedStars = n;
  document.querySelectorAll(".sv-star").forEach(function (el) {
    var v = parseInt(el.dataset.star, 10);
    el.textContent = v <= n ? "★" : "☆";
    el.classList.toggle("filled", v <= n);
  });
}

function handleStarClick(n) {
  if (!currentUser) {
    openAuthModal();
    return;
  }
  setStarRating(n);
}

function handleFeedbackSubmit() {
  if (!currentUser) {
    openAuthModal();
    return;
  }
  if (!selectedStars) {
    document.getElementById("sv-feedback-msg").textContent =
      "Please select a star rating.";
    return;
  }
  var skillId = window._currentSkillId;
  var suggestion = (
    document.getElementById("sv-suggestion").value || ""
  ).trim();
  var meta = currentUser.user_metadata || {};
  var name =
    meta.full_name || meta.user_name || currentUser.email || "Anonymous";
  supabaseClient
    .from("feedback")
    .upsert(
      {
        skill_id: skillId,
        uid: currentUser.id,
        display_name: name,
        stars: selectedStars,
        suggestion: suggestion,
      },
      { onConflict: "skill_id,uid" },
    )
    .then(function (result) {
      if (result.error) {
        var msg = document.getElementById("sv-feedback-msg");
        if (msg) msg.textContent = "Error: " + result.error.message;
        return;
      }
      var msg = document.getElementById("sv-feedback-msg");
      if (msg) msg.textContent = "Thank you for your feedback!";
      loadFeedbackAggregate(skillId);
    });
}
