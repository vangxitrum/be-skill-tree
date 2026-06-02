# BE Skill Tree — Comments, Thumbs-Up & Feedback Design

## Overview

Add three community features to the existing static skill tree:

1. **Comments** — per-skill discussion threads via Giscus (GitHub Discussions-backed)
2. **Thumbs-up** — one-click recommend count per skill, stored in Firestore
3. **Feedback** — 1–5 star rating + optional suggestion text per skill, stored in Firestore

Auth for thumbs-up and feedback: Firebase Auth with GitHub OAuth and Email/Password providers. Giscus handles its own GitHub-only auth independently.

No build step added. Firebase and Giscus SDKs load from CDN. The site remains a static vanilla HTML/CSS/JS app deployable on Vercel.

---

## Architecture

| Concern | System |
|---|---|
| Comments | Giscus widget (GitHub Discussions) |
| Thumbs-up + Feedback data | Firestore |
| Auth for thumbs-up + Feedback | Firebase Auth (GitHub + Email/Password) |
| Hosting | Vercel (unchanged) |

Two auth systems coexist:
- **Giscus** — users sign in with GitHub inside the widget to comment. Firebase is not involved.
- **Firebase Auth** — users sign in via the topbar modal to thumbs-up or give feedback. Giscus is not involved.

---

## Data Model (Firestore)

### `thumbsUp/{skillId}`

One document per skill.

```json
{
  "count": 142,
  "likedBy": {
    "uid_abc": true,
    "uid_xyz": true
  }
}
```

- `count` is maintained via a Firestore transaction on toggle.
- `likedBy` is a map keyed by uid — presence means the user has liked this skill.
- Read is public. Write requires Firebase auth.

### `feedback/{skillId}__{uid}`

One document per user per skill. Doc ID format: `{skillId}__{uid}`.

```json
{
  "skillId": "rest",
  "uid": "uid_abc",
  "displayName": "Tuan",
  "stars": 4,
  "suggestion": "Would love a gRPC comparison example.",
  "createdAt": "<timestamp>"
}
```

- Re-submitting overwrites the existing document (upsert by doc ID).
- Aggregate stats (average stars, rating count) computed client-side by querying `feedback` where `skillId == currentSkillId`.
- Read is public. Write requires Firebase auth.

---

## Firestore Security Rules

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

---

## UI Layout

### Topbar

**Signed out:**
```
[ Category › Skill ]                    [ Sign in ]  [ 12 / 48 ]  ← →  Prev  Next
```
"Sign in" is styled like the existing `topbar-nav-btn`. Clicking opens the auth modal.

**Signed in:**
```
[ Category › Skill ]       [ ◉ Tuan  Sign out ]  [ 12 / 48 ]  ← →  Prev  Next
```
Small avatar circle (initial or photo) + display name + "Sign out" link.

---

### Auth Modal

Centered overlay on dark backdrop. Uses the existing dark surface aesthetic (`--dark`, `--dark-el`).

```
┌─────────────────────────────────────┐
│  Sign in to BE Skill Tree           │
│                                     │
│  [ Continue with GitHub ]           │  ← coral primary button
│                                     │
│  ────────── or ──────────           │
│                                     │
│  Email    [________________]        │
│  Password [________________]        │
│  [ Sign in ]   [ Create account ]   │
│                                     │
│                               [×]   │
└─────────────────────────────────────┘
```

Closes on Escape or backdrop click.

---

### Skill View (bottom, in order after Interview Questions)

```
──────────────────────────────────────

👍  142 people found this useful
[ 👍 Helpful ]   ← button, filled coral when user has liked it

──────────────────────────────────────

▼ Feedback                    ★★★★☆ 4.1 (38 ratings)
  ┌──────────────────────────┐
  │  Your rating: ☆☆☆☆☆     │  ← click to set 1–5
  │  Suggest an improvement  │
  │  [                     ] │
  │  [                     ] │
  │  [ Submit feedback ]     │
  └──────────────────────────┘

──────────────────────────────────────

[ Giscus comments widget ]
  (GitHub Discussions thread per skill)

──────────────────────────────────────
```

- Thumbs-up row is always visible. Button is disabled with a tooltip ("Sign in to recommend") when signed out.
- Feedback section is collapsible (same chevron pattern as existing level sections). Shows aggregate rating in the header when collapsed.
- Giscus widget loads at the bottom. Its own "Sign in with GitHub" link is inside the widget.

---

## Giscus Setup (One-Time)

1. Enable GitHub Discussions on the target repo.
2. Install the [Giscus GitHub App](https://github.com/apps/giscus) on the repo.
3. Visit [giscus.app](https://giscus.app) — select the repo, set mapping to **`specific`** (this is an SPA; the page title doesn't change per skill, so we pass `data-term` = `skill.id` explicitly), choose a category (e.g. "General"), pick theme **`dark`**.
4. Copy the generated `data-repo`, `data-repo-id`, `data-category-id` values into `js/giscus.js`.
5. The Giscus `<script>` tag is injected dynamically into `#sv-comments` each time a skill renders, passing `data-term` = `skill.id` so each skill has its own thread.

---

## Implementation Files

| Action | File | Purpose |
|---|---|---|
| Create | `js/firebase.js` | Firebase init, auth helpers, Firestore read/write for thumbsUp + feedback |
| Create | `js/giscus.js` | Giscus script injection helper |
| Modify | `js/app.js` | Inject thumbsUp, feedback, and Giscus sections into `renderSkill()` |
| Modify | `css/styles.css` | Styles for auth modal, thumbs-up row, feedback section, Giscus container |
| Modify | `index.html` | Add Firebase SDK CDN scripts, auth modal HTML, `<script src="js/firebase.js">`, `<script src="js/giscus.js">` |

---

## In Scope (clarifications)

- Thumbs-up is toggleable: clicking again removes the like and decrements the count.
- Feedback re-submission overwrites the user's previous rating + suggestion (upsert).

## Out of Scope

- Editing or deleting a submitted feedback suggestion after the fact (only re-submit/overwrite)
- Admin moderation UI for feedback suggestions
- Email notifications for new comments or feedback
- Mobile hamburger menu changes
- Searching inside comments
