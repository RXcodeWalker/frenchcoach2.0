---
name: implement
description: Execute a reviewed, approved implementation plan faithfully. Invoke when starting its implementation in a fresh session.
disable-model-invocation: true
---

# Implement an Approved Plan

Use this skill only with an approved implementation plan. Implement the approved design; do not redesign it.

## Authority and scope

- The approved plan is authoritative for intended behavior, scope, and approved architecture.
- The current codebase is authoritative for implementation state and repository facts. Never invent or force facts to make the plan appear consistent.
- Preserve the plan's intended behavior while adapting to factual implementation details when that does not change scope.
- Implement only the plan. Do not add features, refactor unrelated code, optimize speculatively, introduce future-facing abstractions, anticipate later steps, or change existing behavior unless the plan requires it.

## Before editing

Read the relevant plan sections. Inspect the affected code, contracts, conventions, and tests; identify the files and components involved. Do not assume facts about code you have not inspected.

Record `git status` and establish a practical baseline for the affected area, including applicable tests, typechecks, and builds. Record pre-existing failures; do not fix them unless the plan includes them.

If the codebase materially contradicts the plan in a way that affects architecture, behavior, data integrity, security, public APIs, backwards compatibility, or scope, stop and ask for confirmation. For minor discrepancies, adapt only when intent and scope are unchanged, and document the deviation.

## Implement and verify incrementally

Work through one plan slice at a time. For each slice, implement only its required work and follow existing repository conventions. Do not silently change architectural decisions or solve future slices early.

After each slice:

1. Run the plan-specified tests and any relevant additional checks.
2. Fix failures introduced by this session; do not weaken or delete tests to make them pass.
3. Inspect the diff, compare it with the plan, and check for scope creep.
4. Report what changed, checks run and results, deviations, and remaining risks before continuing.

## Complete and commit

Do not claim completion until planned verification and relevant typechecking, linting, and build checks have run; acceptance criteria are satisfied; and the complete diff and status have been reviewed for unintended files, unrelated changes, deviations, and unresolved concerns.

Immediately before committing, inspect `git status` and the complete diff. Confirm that every staged file was changed in this session and that no unrelated or pre-existing change is staged. Preserve pre-existing changes and commit only this session's work.

Commit directly to the current branch. Do not create a new branch, and do not branch off `main` even when starting from it — this project commits and pushes straight to `main`.

After the commit succeeds, run `git push` to the tracked remote branch. This is a required final step, not optional — the task is not complete until the commit is pushed. Report the push result.
