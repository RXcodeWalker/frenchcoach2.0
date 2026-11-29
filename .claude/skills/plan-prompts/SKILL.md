---
name: plan-prompts
description: Turn the feature(s) discussed in this conversation into ready-to-paste planning prompts. For several features it also decides how many Claude sessions to run, what each does, in what order, and which model and effort level each should use. Use when the user types /plan-prompts, or asks for "a prompt to plan X", "split these into sessions", or "which model/effort for this".
argument-hint: "[optional: which features, constraints, budget notes]"
---

# plan-prompts

The user brainstorms features with Claude, then wants to *plan* them in fresh sessions. Your job is to
write those planning prompts so they never have to retype context, and to choose the cheapest session
layout that still gets quality. You output prompts; you do not plan or build the features yourself.

`$ARGUMENTS` may narrow the scope ("only the live AI partner", "keep it under 3 sessions", "I'm low on budget").
Honor it. With no arguments, use every feature or idea the conversation has converged on.

## Step 1: Collect the features

From the conversation, list each candidate feature in one line. Drop anything the user rejected or
only mentioned in passing. If the conversation has no clear feature, say so in one sentence and ask
what to plan. Do not invent features.

## Step 2: Gather context (cheaply)

A planning session starts cold, so the prompt must carry what it needs. Pull from the conversation first,
then verify against the repo only what the prompt will name:

- Decisions and constraints the user already made in this chat (copy them as-is; never re-open them).
- Which runtime surface(s) it touches (`src/`, `server/`, `backend/` which is a separate git repo) and
  the likely files or modules, found with Glob/Grep, not guessed.
- The matching spec in `docs/systems/`, the relevant `.claude/rules/*.md` file (see the Known Traps
  table in the root `CLAUDE.md`) and any ADR in `docs/decisions/` that constrains it.
- Cross-cutting hazards: AI quota features need an `ai_quota_limits` migration first; new XP sources need a
  row in `xp_source_limits`; the Assessment Engine (`src/domain/igcse/`) is high risk; Learn/Coached
  feedback never emits marks; Premium only raises limits; backend commits need `git -C backend push`.
  Only mention the ones that apply.

If a fact can't be verified, write it into the prompt as an open question for the planner. Never state a guess as fact.

## Step 3: Decide the session layout

Default to the FEWEST sessions that keep each one focused. More sessions cost more because each re-reads
context, and parallel ones can conflict. Apply these rules:

- **One session per feature** when features are independent. **Merge** features that touch the same files,
  the same migration, or the same spec, or where one is a small extension of another.
- **Split a single feature** only when it spans clearly separate surfaces that can be planned independently
  (e.g. backend schema + RPC contract vs. frontend UI) AND the interface between them can be written down first.
- **Order**: put anything others depend on first (schema, quota seeds, shared types, API contracts). Mark which
  sessions can run in parallel and which must wait, and say what the later ones need from the earlier ones.
- **Shared-file collisions**: if two parallel sessions would edit the same file (`AppContext` reducer, `vercel.json`,
  the same migration timestamp range, `CLAUDE.md`), serialize them or assign the file to one session.
- **Plan then build**: planning sessions only plan. If implementation is clearly small and obvious, say it can be
  one session (plan + build) and don't spend a separate planning session on it.

## Step 4: Pick model and effort per session

Spend on judgement, save on execution. Models: Opus 5.5 (deep reasoning), Sonnet 5.5 (default workhorse),
Haiku 5.5 (mechanical). Effort: low, medium, high, xhigh, max.

| Situation | Model / effort |
|---|---|
| Ambiguous design, new architecture, security/auth/billing/RLS, Assessment Engine or scoring, data migrations, anything costly to get wrong | **Opus, high** (xhigh only if the problem is genuinely tangled) |
| Clear feature with a known pattern in the codebase, moderate scope | **Sonnet, medium** (high if it crosses surfaces) |
| Small, well-specified UI/copy/content changes, wiring, tests for existing behavior | **Sonnet, low or medium** |
| Mechanical edits, renames, bulk content, formatting | **Haiku, low** |
| `max` effort | Never by default. Only when the user explicitly asks. |

Rules of thumb: Opus is for the one session that makes the hard decisions; its output (a written plan) lets cheaper
models execute. A planning session usually deserves a higher tier than the build session that follows it.
If a session is Opus, give one sentence on why it earns it. If budget is tight (user said so), downgrade
everything by one step except security/billing/scoring sessions, and say what that risks.

## Step 5: Write the output

Use exactly this structure.

### 1. Verdict (3 to 6 lines)
Features found, how many sessions, run order (parallel vs sequential), and a rough relative cost
(low / medium / high). Then, in at most 3 bullets, critique the scope straight: what to cut, what is
redundant, what will likely bite (risk, dependency, hidden cost). Be direct, not harsh, and don't hedge.
Offer a stronger alternative if one exists.

### 2. Session table
| # | Session | Model | Effort | Why this tier | Depends on |
One row per session.

### 3. The prompts
One fenced code block per session (so each is one-click copyable), headed `Session N: <name>`
with a line above the block: `Start with /plan` (or "no plan mode needed"), plus model and effort.
Every prompt must be self-contained and follow this skeleton:

```
Goal: <one sentence, user's outcome, not the implementation>.
Context: <decisions already made in discussion; who it's for; what exists today>.
Relevant code and docs: <repo-relative paths, spec sections, rule files, ADRs to read first>.
Constraints: <repo rules that apply, scope limits, things already decided that must not be re-opened>.
Produce: <a plan only, no code: files to change, order of steps, data/API contracts, tests to add or run,
risks, open questions for the owner, and a rough size (S/M/L). Keep it under N lines.>
Dependencies: <what earlier sessions must have decided; or "none">.
Done when: <how we'd know the feature works, including the test or command that proves it>.
```

Keep each prompt tight: only context the planner can't cheaply discover itself. Don't paste whole files.
Don't tell the planner to ask the owner questions it could answer from the repo.

### 4. Run order
Two or three lines: which to start now, which in parallel, which to wait on and what to carry forward
(e.g. "paste Session 1's plan summary into Session 3").

### 5. One sharp question
End with a single question that exposes the biggest gap in the user's thinking about these features
(e.g. the success metric, the cost per user of the AI feature, what they'd cut if they could only ship one).

## Rules

- Do not plan or implement the features here. Output prompts only.
- Do not create files, commit, or spawn sessions unless the user asks.
- Don't pad. If there is a single small feature, give one prompt, skip the table, and keep the verdict to two lines.
- Never put secrets or tokens into a prompt.
