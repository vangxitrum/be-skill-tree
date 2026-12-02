import type { Category } from '../lib/types'
// Categories 15–16: CS Fundamentals · Git
export const CATS_5: Category[] = [

// ─────────────────────────────── 15 CS FUNDAMENTALS ──────────────────────────
{id:'cs-fundamentals',icon:'🧠',title:'CS Fundamentals',skills:[

{id:'pointers',name:'Pointers & Memory',desc:'The mental model behind memory addresses, stack vs heap allocation, and how to use pointer semantics safely — no dangling references, no silent copies.',
insight:'Every variable is bytes at an address. A pointer is just that address stored as a value. Most memory bugs — nil dereference, accidental copy, stale reference — come from losing track of who owns what memory and when it is valid. Build the model once; it transfers directly to C, Go, Rust, and any systems language.',
levels:['junior','middle','senior'],
junior:[
'<strong>A pointer stores a memory address, not a value.</strong> <code>&x</code> gives you the address of <code>x</code>; <code>*p</code> dereferences it to get the value. Modifying <code>*p</code> modifies <code>x</code> — there is one copy of the data and two ways to reach it.',
'<strong>Stack memory lives for the duration of the function call; heap memory persists until freed or GC\'d.</strong> Stack allocation is zero-overhead — the stack pointer just advances. Heap allocation goes through an allocator and, in managed runtimes, the GC. Prefer stack when you can.',
'<strong>nil is a zero pointer — it holds no valid address.</strong> Dereferencing nil is a runtime crash. A pointer returned from a function that found nothing should be nil; callers must check before dereferencing.',
'<strong>Pass by value copies data; pass by pointer shares it.</strong> Passing a 2 KB struct by value copies 2 KB on every call. A pointer is 8 bytes on 64-bit hardware. Pass pointers for large structs you want to mutate; pass values for small immutable data — copies are cheaper than indirections when data fits in a register.',
],
middle:[
'<strong>Escape analysis determines stack vs heap — the compiler decides.</strong> In Go, <code>go build -gcflags="-m" ./...</code> prints every escape decision. A value escapes to the heap when it outlives its frame: returned by address, stored in an interface, sent to a channel, or closed over by a goroutine. Heap-allocated values pressure the GC.',
'<strong>Aliasing means two pointers into the same memory can cause surprises.</strong> If <code>a</code> and <code>b</code> point to the same struct, writing through <code>a</code> changes what <code>b</code> reads. Aliasing is valid and useful — slice internals, maps, and channel buffers all rely on it — but uncontrolled aliasing across goroutines is a data race.',
'<strong>Slices are already reference types — do not reach for <code>*[]T</code>.</strong> A slice header is (pointer, len, cap) — 24 bytes. Passing a slice by value copies only the header; the backing array is shared. <code>*[]T</code> is only needed if you must replace the entire slice variable in the caller.',
'<strong>Cache locality: sequential access is 10–50× faster than pointer chasing.</strong> A <code>[]Point</code> stores all fields contiguously — the CPU prefetcher loves it. A <code>[]*Point</code> stores pointers contiguously but scatters the actual structs across the heap — every access is a potential L3 miss.',
],
senior:[
'<strong><code>unsafe.Pointer</code> escapes Go\'s type system — the compiler cannot verify safety.</strong> It enables zero-copy conversions (string↔[]byte), struct field offset arithmetic (<code>unsafe.Offsetof</code>), and C interop. Every use is a manual proof that the memory is valid, correctly aligned, and not concurrently modified.',
'<strong>Memory pools (<code>sync.Pool</code>) reuse heap objects to reduce GC pressure.</strong> Hot paths that allocate, use, and discard thousands of short-lived objects — parsers, request buffers, encoder scratch space — benefit from pooling. Objects from the pool may hold stale state: zero before use. Pool entries are cleared each GC cycle.',
'<strong>Understand your runtime\'s ownership model to predict when cleanup runs.</strong> Go\'s GC is concurrent and non-deterministic — <code>runtime.SetFinalizer</code> fires "eventually," not on last reference. For deterministic cleanup of file handles, connections, and locks, use <code>defer</code> + explicit Close. Never rely on finalizers for correctness.',
],
bestPractices:[
{type:'do',   text:'<strong>Use pointer receivers only when the method mutates the struct or the struct is large.</strong> Mixing pointer and value receivers on the same type confuses the method set and causes unexpected interface satisfaction failures.'},
{type:'dont', text:'<strong>Do not take the address of a loop variable and capture it in a closure.</strong> All closures share the one variable — by the time they run, the loop has finished and the variable holds its final value.'},
{type:'warn', text:'<strong><code>interface{}</code> (any) boxes values onto the heap.</strong> Storing a small int in an interface allocates. In hot paths that box millions of values per second, this shows up in profiles. Prefer typed APIs or generics in performance-sensitive code.'},
],
examples:[
{title:'Pointer basics & nil guard — Go',lang:'go',code:`<span class="kw">func</span> findUser(id <span class="kw">string</span>) *User {
    <span class="kw">if</span> id == <span class="str">""</span> {
        <span class="kw">return</span> <span class="kw">nil</span> <span class="cmt">// caller must nil-check</span>
    }
    <span class="kw">return</span> &User{ID: id} <span class="cmt">// escapes to heap — returned by address</span>
}

<span class="kw">func</span> main() {
    u := <span class="fn">findUser</span>(<span class="str">"42"</span>)
    <span class="kw">if</span> u == <span class="kw">nil</span> {
        log.<span class="fn">Fatal</span>(<span class="str">"user not found"</span>)
    }
    fmt.<span class="fn">Println</span>(u.ID)
}`,note:'The &User literal escapes to the heap because its address is returned — go build -gcflags="-m" confirms this. Always nil-guard a pointer before dereferencing when the callee may return nil.'},
{title:'Loop variable capture — Go',lang:'go',code:`<span class="cmt">// WRONG — all closures share the same &i</span>
fns := <span class="kw">make</span>([]<span class="kw">func</span>(), <span class="num">3</span>)
<span class="kw">for</span> i := <span class="num">0</span>; i < <span class="num">3</span>; i++ {
    fns[i] = <span class="kw">func</span>() { fmt.<span class="fn">Println</span>(i) } <span class="cmt">// prints 3, 3, 3</span>
}

<span class="cmt">// CORRECT — shadow i to create a new variable each iteration</span>
<span class="kw">for</span> i := <span class="num">0</span>; i < <span class="num">3</span>; i++ {
    i := i
    fns[i] = <span class="kw">func</span>() { fmt.<span class="fn">Println</span>(i) } <span class="cmt">// prints 0, 1, 2</span>
}
<span class="cmt">// Go 1.22+: loop variable is per-iteration by default</span>`,note:'In Go < 1.22 the loop variable i is one variable mutated each iteration. Closures hold a pointer to i, not a copy of its value. Shadow with i := i to capture per-iteration. Go 1.22 changed the semantics — per-iteration scope is now the default.'},
{title:'sync.Pool — reduce GC pressure',lang:'go',code:`<span class="kw">var</span> bufPool = sync.Pool{
    New: <span class="kw">func</span>() <span class="kw">any</span> {
        b := <span class="kw">make</span>([]<span class="kw">byte</span>, <span class="num">0</span>, <span class="num">4096</span>)
        <span class="kw">return</span> &b
    },
}

<span class="kw">func</span> handle(w http.ResponseWriter, r *http.Request) {
    bp := bufPool.<span class="fn">Get</span>().(*[]<span class="kw">byte</span>)
    buf := (*bp)[:<span class="num">0</span>] <span class="cmt">// reset length, keep capacity</span>
    <span class="kw">defer</span> <span class="kw">func</span>() {
        *bp = buf
        bufPool.<span class="fn">Put</span>(bp)
    }()
    buf = <span class="fn">buildResponse</span>(buf, r)
    w.<span class="fn">Write</span>(buf)
}`,note:'Pool reuses the backing array across requests — no allocator round-trip for the common case. Always reset the slice length to 0 before use, or you read stale data. The pool never grows unboundedly: entries are collected each GC cycle.'},
]},

]}, // end CS Fundamentals

// ─────────────────────────────── 16 GIT ──────────────────────────────────────
{id:'git',icon:'🌿',title:'Git',skills:[

{id:'git-fundamentals',name:'Git Fundamentals',desc:'The object model, three-area workflow, and the core commands — the mental model that makes every git operation predictable.',
insight:'Git is not a file-versioning system — it is an immutable graph of content-addressed snapshots. Once you see the object graph (blob → tree → commit → ref), every git command becomes a graph operation and the confusion goes away.',
levels:['junior','middle','senior'],
junior:[
'<strong>Three areas: working tree, staging area (index), repository.</strong> <code>git add</code> moves changes into the index. <code>git commit</code> snapshots the index into a new commit object. <code>git status</code> shows the delta between all three. Never commit without reading <code>git status</code> first.',
'<strong>HEAD is a pointer to your current position.</strong> Normally HEAD points to a branch name, which points to the latest commit on that branch. Detached HEAD means HEAD points directly to a commit hash — new commits will become unreachable once you switch branches.',
'<strong><code>git diff</code> shows unstaged changes; <code>git diff --cached</code> shows staged changes.</strong> Reading both before committing prevents "I thought I staged that" surprises. <code>git show</code> displays the last commit\'s full diff.',
'<strong><code>git log --oneline --graph --all</code> is your map.</strong> The ASCII graph shows branch topology — where branches diverged and where they merged. Add <code>--decorate</code> to see branch and tag labels alongside commits.',
],
middle:[
'<strong>Git objects are content-addressed and immutable.</strong> SHA-1(content) → blob (file contents), tree (directory listing), commit (tree + parent + metadata), annotated tag. Two files with identical content share one blob. Changing any byte in any object changes its hash and breaks the chain — this is why git history is tamper-evident.',
'<strong><code>git rebase</code> replays commits onto a new base — the hashes change.</strong> <code>git rebase main</code> takes each commit on your feature branch and re-applies it on top of the latest main commit. The replayed commits are new objects. Never rebase commits that others have already pulled — their branches will diverge with no clean way back.',
'<strong><code>git reflog</code> is the undo history for HEAD movements.</strong> Every rebase, reset, and checkout is recorded. <code>git reflog; git checkout &lt;hash&gt;</code> recovers work apparently lost to a hard reset or botched rebase. Reflog entries expire after 90 days by default.',
],
senior:[
'<strong><code>git bisect</code> automates binary search for the commit that introduced a bug.</strong> <code>git bisect start; git bisect bad HEAD; git bisect good &lt;hash&gt;</code>. Git checks out the midpoint; you test and mark good/bad. After log₂(N) steps, bisect names the first bad commit. Pass a test script to <code>git bisect run</code> to automate the good/bad decision entirely.',
'<strong>Signed commits (GPG / SSH) prove authorship cryptographically.</strong> <code>git config commit.gpgsign true</code>. GitHub and GitLab display "Verified" badges. Enforced in high-compliance environments where impersonation via crafted committer metadata is a real risk.',
'<strong>Git pack files and GC keep large repositories performant.</strong> <code>git gc --aggressive</code> packs loose objects, delta-compresses them, and prunes unreachable objects. Git auto-runs a lightweight GC periodically, but monorepos or repos with large binary history may need manual tuning of <code>gc.auto</code> and periodic repacks.',
],
bestPractices:[
{type:'do',   text:'<strong>Atomic commits — one logical change per commit.</strong> <code>git bisect</code> and <code>git blame</code> both rely on each commit being a coherent unit. "Fix login + refactor auth + bump deps" as one commit is a debugging nightmare.'},
{type:'dont', text:'<strong>Never force-push to shared branches.</strong> It rewrites public history and orphans commits in collaborators\' local repositories. Use <code>git revert</code> to add an undoing commit instead.'},
{type:'warn', text:'<strong><code>git clean -fd</code> permanently deletes untracked files.</strong> Unlike most git operations, this cannot be undone via reflog — untracked files were never in the object store. Run <code>git clean -nfd</code> (dry run) first.'},
],
examples:[
{title:'Core workflow',lang:'sh',code:`# check what changed before staging
git status
git diff

# stage specific files (not git add . blindly)
git add src/auth/login.go src/auth/middleware.go

# verify what is staged
git diff --cached

# commit with a clear message
git commit -m "feat(auth): validate JWT expiry before handler"

# navigate history
git log --oneline --graph --all --decorate`,note:'Reading git diff --cached before committing is the cheapest way to catch "I staged the wrong file" before it lands in history. Staging specific files rather than git add . prevents accidentally committing debug code or env files.'},
{title:'Bisect to find a regression',lang:'sh',code:`git bisect start
git bisect bad HEAD                  # current commit is broken
git bisect good v2.3.0               # last known-good release

# git checks out the midpoint — test it, then:
git bisect good   # or: git bisect bad

# repeat until bisect prints:
# a1b2c3d is the first bad commit

# automate with a test script:
git bisect run go test ./auth/... -run TestLogin

git bisect reset                     # return to HEAD`,note:'git bisect run hands off the good/bad decision to a script — git feeds it each midpoint commit and checks the exit code (0 = good, non-zero = bad). A 500-commit history resolves in 9 steps.'},
]},

{id:'git-branching',name:'Branching & Merging',desc:'Branching strategies, merge vs rebase, pull request workflows, and the team conventions that prevent integration hell.',
insight:'A branch is just a pointer to a commit — creating one is free. The cost is social, not technical. Every branching strategy is a set of conventions about which branches exist, who can push where, and when things merge. The right strategy is the simplest one your team will actually follow consistently.',
levels:['junior','middle','senior'],
junior:[
'<strong>Create a branch for every unit of work.</strong> <code>git checkout -b feat/user-login</code> gives you isolation — main stays stable while you experiment. Commit freely on the branch; clean up before the pull request.',
'<strong>A fast-forward merge needs no merge commit; a three-way merge creates one.</strong> Fast-forward is possible when the target branch has not advanced since you branched off. When it has, git creates a merge commit with two parents — the branch and the target.',
'<strong>Delete branches after merging.</strong> <code>git branch -d feat/user-login</code> locally; <code>git push origin --delete feat/user-login</code> remotely. Stale branches are navigation noise and imply work is still in flight.',
'<strong>Resolve conflicts by understanding both sides.</strong> Open the conflicted file, read both changes, and write the correct combined result — do not just accept one side blindly. <code>git add &lt;file&gt;</code> marks it resolved; <code>git merge --abort</code> backs out if you need to start over.',
],
middle:[
'<strong>GitHub Flow: main is always deployable; features ship via short-lived branches + PR.</strong> Simple, CI-friendly, designed for continuous deployment. All features merge to main. No release branches. If main is green, you can deploy.',
'<strong>Gitflow: main, develop, feature/*, release/*, hotfix/* branches.</strong> Structured for teams with fixed release cycles or multiple maintained versions. The ceremony is justified only when you are genuinely maintaining several released versions simultaneously.',
'<strong>Trunk-Based Development: everyone commits to main (or branches lasting < 24h).</strong> Feature flags gate in-progress work. Eliminates long-lived divergence. DORA metrics research shows TBD correlates strongly with elite engineering team performance.',
'<strong>Interactive rebase before PR: <code>git rebase -i HEAD~N</code>.</strong> Squash "wip" commits, fix typos in messages, reorder, drop accidental commits. Deliver a clean, reviewable history — reviewers are reading the story of your changes.',
],
senior:[
'<strong>Branch protection rules are policy enforced mechanically.</strong> Require PR review + CI green before merge to main. Required status checks, dismiss stale reviews on new pushes, require linear history. "We trust everyone" is not a policy; it is the absence of one.',
'<strong>Semantic branch names enable tooling automation.</strong> <code>feat/</code>, <code>fix/</code>, <code>chore/</code> prefixes feed commit-message parsers (conventional commits, release-please) that auto-generate changelogs and bump semver. Enforce naming with branch protection rules or pre-push hooks.',
'<strong>Merge strategy consistency matters at scale.</strong> Squash-merge: clean main history, one commit per PR, lose granular context. Merge commit: preserves topology, noisy for bisect. Rebase-merge: linear history, preserves individual commits. Pick one per repo and enforce it — mixed strategies make blame and bisect unreliable.',
],
bestPractices:[
{type:'do',   text:'<strong>Keep branches short-lived (ideally under a week).</strong> The longer a branch lives, the more main diverges, the worse the merge conflicts, and the harder code review becomes.'},
{type:'dont', text:'<strong>Do not rebase a branch that others have already pulled.</strong> Rebased commits are new objects with new hashes — everyone else\'s local copy now has orphaned commits with no clean path to rejoin.'},
{type:'warn', text:'<strong>Squash merges hide who wrote what.</strong> <code>git blame</code> on the squashed commit points to the person who pressed "merge." If your team uses blame for context, preserve individual commits with rebase-merge or merge commits.'},
],
examples:[
{title:'Feature branch workflow',lang:'sh',code:`# branch off latest main
git checkout main && git pull
git checkout -b feat/payment-retry

# commit freely during development
git commit -m "wip: payment retry loop"
git commit -m "wip: fix off-by-one"

# before PR: clean up history
git rebase -i HEAD~2
# → squash second into first, rewrite message:
#   "feat(payments): retry failed charges up to 3 times"

# rebase onto latest main to resolve conflicts now
git fetch origin
git rebase origin/main

git push -u origin feat/payment-retry
# → open PR`,note:'Rebasing onto origin/main before pushing means the PR diff is clean — no merge-with-main commit cluttering the review. The interactive rebase collapses WIP commits into one coherent story.'},
{title:'Merge vs rebase topology',lang:'sh',code:`# MERGE — preserves topology, adds merge commit
#   A - B - C  (main)
#        \\   \\
#         D - E - M  ← merge commit, two parents

git checkout main
git merge feat/login

# REBASE — linear history, commits re-applied on top
#   A - B - C - D' - E'  (main)
#               ↑
#               replayed on top of C

git checkout feat/login
git rebase main
git checkout main
git merge feat/login  # fast-forward, no merge commit`,note:'Rebase gives a linear history that is easier to read with git log and bisect, but rewrites commit hashes. Merge preserves the true parallel-development story. --no-ff on the final merge preserves a merge commit as a visible PR boundary even after rebasing.'},
]},

{id:'git-advanced',name:'Advanced Git',desc:'Reflog, cherry-pick, worktrees, hooks, and the low-level operations that separate engineers who own the tool from those who fear it.',
insight:'The advanced commands are precise scalpels for the same object graph you already understand. Cherry-pick copies a single commit. Worktrees check out multiple branches simultaneously. Hooks inject scripts at lifecycle points. Each one is one graph operation with a name.',
levels:['junior','middle','senior'],
junior:[
'<strong><code>git stash</code> is a stack of WIP snapshots.</strong> <code>git stash push -m "half-done login refactor"</code> saves uncommitted changes and reverts the working tree to HEAD. <code>git stash pop</code> restores the top entry. Use it to context-switch without creating a half-baked commit.',
'<strong><code>git cherry-pick &lt;hash&gt;</code> applies a single commit from any branch onto the current branch.</strong> Use for backporting a bug fix from main to a release branch without merging all of main. The cherry-picked commit is a new object with a new hash.',
'<strong><code>git revert &lt;hash&gt;</code> creates a new commit that undoes a previous commit.</strong> Unlike reset, revert is safe on shared branches — it adds to history rather than rewriting it. The standard way to undo a shipped commit.',
],
middle:[
'<strong><code>git worktree add</code> checks out a second branch into a separate directory — no stashing required.</strong> <code>git worktree add ../hotfix hotfix/v2-crash</code> gives you a clean working tree for the hotfix without disturbing your current feature work. Multiple worktrees share one .git directory.',
'<strong>Git hooks are shell scripts in <code>.git/hooks/</code> that run at lifecycle events.</strong> <code>pre-commit</code>: run linter, block secrets. <code>commit-msg</code>: enforce conventional commit format. <code>pre-push</code>: run tests. Hooks are local by default — use tools like Husky or Lefthook to version-control and install them across the team.',
'<strong><code>git log -S "string"</code> (pickaxe) finds commits that added or removed a specific string.</strong> The fastest way to answer "when was this function added / who deleted this line." Combines with <code>--all</code> to search across all branches.',
],
senior:[
'<strong><code>git filter-repo</code> rewrites history at scale — the modern replacement for filter-branch.</strong> Remove a large binary committed by mistake, extract a subdirectory into its own repo, strip credentials from history. It rewrites every commit hash — every collaborator must re-clone. Coordinate with the team before running.',
'<strong>Partial clone and sparse checkout for monorepos.</strong> <code>git clone --filter=blob:none</code> skips blob download until checkout. <code>git sparse-checkout set src/payments</code> limits the working tree to one subdirectory. Essential for monorepos where a full clone is multiple GB and most engineers work in one service.',
'<strong>ORIG_HEAD, MERGE_HEAD, CHERRY_PICK_HEAD are temporary refs git sets during in-progress operations.</strong> If a merge or rebase is interrupted by conflicts, these refs let scripts and tools know what operation is in flight. <code>git merge --abort</code> reads MERGE_HEAD to know what to undo.',
],
bestPractices:[
{type:'do',   text:'<strong>Use <code>git worktree</code> for hotfixes when a feature branch is in progress.</strong> Stashing a feature to switch context loses the mental stack. A worktree lets you fix and ship without touching your current working tree.'},
{type:'dont', text:'<strong>Do not use <code>git reset --hard</code> without checking <code>git reflog</code> first.</strong> Hard reset discards uncommitted changes permanently (not in reflog — only committed objects are recoverable). Run <code>git stash</code> as a safety net before any hard reset.'},
{type:'warn', text:'<strong>Hooks are not a security boundary.</strong> A <code>pre-commit</code> hook runs in the developer\'s environment — it can be skipped with <code>--no-verify</code>. Enforce the same checks in CI; local hooks are a convenience, not a control.'},
],
examples:[
{title:'git worktree for parallel branches',lang:'sh',code:`# currently on: feat/new-checkout
# urgent hotfix needed on main

git worktree add ../hotfix-workspace main
cd ../hotfix-workspace

git checkout -b hotfix/nil-panic
# ... make fix, commit, push, merge ...

cd -  # back to original tree, feat/new-checkout intact
git worktree remove ../hotfix-workspace`,note:'git worktree shares the .git directory — no need to clone again. Both trees are live simultaneously. Remove the worktree after the hotfix to avoid stale worktree warnings.'},
{title:'Hooks with Lefthook',lang:'sh',code:`# lefthook.yml at repo root
pre-commit:
  commands:
    lint:
      glob: "*.go"
      run: golangci-lint run {staged_files}
    secrets:
      run: detect-secrets scan --baseline .secrets.baseline

commit-msg:
  commands:
    conventional:
      run: commitlint --edit {1}

# install on clone:
lefthook install`,note:'Lefthook installs the hook scripts and runs them in parallel. Scoping lint to {staged_files} means only changed files are linted — the hook runs in milliseconds, not minutes. Commit-msg hook rejects non-conventional commits before they land in history.'},
{title:'Pickaxe: find when code was added/removed',lang:'sh',code:`# find commits that added or removed "idempotencyKey"
git log -S "idempotencyKey" --all --oneline

# find commits where the count of "idempotencyKey" changed
git log -G "idempotencyKey" --all --oneline

# show the actual diff for each match
git log -S "idempotencyKey" --all -p

# blame a single line across renames
git log --follow -p -- path/to/file.go`,note:'Pickaxe (-S) finds commits where the number of occurrences of the string changed — useful for "when was this introduced / when was it removed." -G uses a regex and matches any diff line, not just count changes. Both work across all branches with --all.'},
]},

]} // end Git

]
