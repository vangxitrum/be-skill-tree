import type { ContentEnrichment } from '../lib/types'

export const ENRICHMENT_5: Record<string, ContentEnrichment> = {
  pointers: {
    productionScenario:
      'A Go ingestion service must reuse large decode buffers without retaining entire request payloads or racing on shared backing arrays. Engineers inspect escape analysis and allocation profiles, define ownership at API boundaries, and release external resources explicitly rather than relying on finalizers.',
    failureModes: [
      'A slice into a large buffer remains reachable after parsing; the garbage collector retains the full backing array and memory usage grows with traffic.',
      'Two goroutines mutate aliased memory without synchronization; a data race produces corrupt state or a runtime failure.',
      'Code dereferences a pointer after a missing-result path returns nil; the process panics while serving the request.',
    ],
    checklist: [
      'Document whether each pointer-bearing parameter is borrowed, retained, or mutated.',
      'Run escape analysis and allocation benchmarks before optimizing a hot path.',
      'Copy subslices that must outlive a large or reusable backing buffer.',
      'Guard nullable pointers and close files, sockets, and locks deterministically.',
    ],
    references: [
      {
        title: 'The Go Programming Language Specification: Pointer types',
        url: 'https://go.dev/ref/spec#Pointer_types',
      },
      {
        title: 'ISO C Working Draft N1570: Pointers and object lifetime',
        url: 'https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf',
      },
    ],
  },
  'git-fundamentals': {
    productionScenario:
      'A release engineer notices that a deployment commit contains a generated credential file and omits the intended migration. They compare the working tree, index, and HEAD, rebuild an atomic staged snapshot, and inspect the commit graph before publishing it.',
    failureModes: [
      'A developer commits without reviewing the index; unrelated debug files enter immutable history and complicate review or incident response.',
      'Work continues from a detached HEAD and the checkout later moves elsewhere; the new commits become unreachable from a branch and appear lost.',
      'A generated secret is staged with a broad add command; the credential persists in repository history even after the file is deleted.',
    ],
    checklist: [
      'Read git status and git diff before staging any change.',
      'Stage deliberate paths or hunks, then review git diff --cached.',
      'Confirm HEAD points to the intended branch before committing.',
      'Inspect git log --oneline --graph --decorate before pushing.',
    ],
    references: [
      {
        title: 'Git Glossary',
        url: 'https://git-scm.com/docs/gitglossary',
      },
      {
        title: 'Git Repository Layout',
        url: 'https://git-scm.com/docs/gitrepository-layout',
      },
    ],
  },
  'git-branching': {
    productionScenario:
      'Two teams modify the same payment workflow while a release branch receives an urgent compliance fix. Maintainers choose whether to merge, rebase, or backport based on branch ownership, preserve reviewed history, and require CI on the integrated result.',
    failureModes: [
      'A developer rebases commits already consumed by collaborators; rewritten identities create divergent histories and duplicate changes during reconciliation.',
      'A long-lived feature branch is integrated only at release time; accumulated semantic conflicts delay the release and hide regressions.',
      'A conflict is resolved by accepting one side wholesale; valid behavior from the other branch disappears despite a syntactically successful merge.',
    ],
    checklist: [
      'Fetch the target branch and inspect the divergence graph before integration.',
      'Rebase only private work; merge or revert history already shared with others.',
      'Resolve each conflict from the intended combined behavior, then run focused tests.',
      'Require review and green status checks on the final integrated commit.',
    ],
    references: [
      {
        title: 'git-merge Manual',
        url: 'https://git-scm.com/docs/git-merge',
      },
      {
        title: 'git-rebase Manual',
        url: 'https://git-scm.com/docs/git-rebase',
      },
    ],
  },
  'git-advanced': {
    productionScenario:
      'An urgent production fix must be backported while an engineer has an unfinished refactor and a release commit was accidentally reset. They isolate the hotfix in a worktree, cherry-pick the reviewed change, and use reflog evidence to recover the displaced branch tip.',
    failureModes: [
      'A history rewrite is pushed without coordinating clones and forks; every downstream branch diverges and requires manual repair.',
      'A client-side hook is treated as an enforcement boundary; a skipped hook allows untested or policy-violating commits into the remote repository.',
      'A cherry-pick copies a fix without its prerequisite commit; the release branch builds incorrectly or fails under the original production condition.',
    ],
    checklist: [
      'Create a separate worktree before interrupting dirty, in-progress work.',
      'Inspect a commit and its dependencies before cherry-picking it.',
      'Record the current refs and coordinate all consumers before rewriting history.',
      'Replicate hook checks in CI and test recovery commands on disposable refs.',
    ],
    references: [
      {
        title: 'git-worktree Manual',
        url: 'https://git-scm.com/docs/git-worktree',
      },
      {
        title: 'git-reflog Manual',
        url: 'https://git-scm.com/docs/git-reflog',
      },
    ],
  },
}
