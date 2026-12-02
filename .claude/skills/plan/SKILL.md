---
name: plan
description: Investigate the codebase, surface every material ambiguity as targeted clarification questions, and produce an implementation-ready plan grounded in verified repository facts. Invoke when asked to plan a feature, change, or fix rather than implement it directly.
disable-model-invocation: true
---

# Plan From a Goal, Not a Spec

Treat the request as a goal, not a complete specification. Do not assume what is meant when intent, scope, UX, behavior, architecture, edge cases, or constraints are unclear.

## Investigate before planning

Thoroughly investigate the existing codebase before drafting anything. Understand the relevant architecture, conventions, dependencies, data flow, and existing behavior. Trace the relevant code paths, inspect existing implementations and tests, and identify how the requested feature should fit into the current system rather than designing in isolation.

## Ask before finalizing

Explicitly identify every meaningful ambiguity, missing requirement, risky assumption, or decision that could materially change the implementation. Ask targeted clarification questions for those issues before finalizing the plan:

- Questions must be concrete and decision-oriented, not generic.
- Where there are multiple reasonable options, briefly explain the tradeoffs and ask which to choose.
- Do not ask about things reliably determined from the existing codebase, established project conventions, or the explicit request — resolve those yourself instead.
- The goal is to eliminate uncertainty, not merely list it.

## Produce the plan

Once all material uncertainties are resolved, produce a detailed, implementation-ready plan grounded in the actual repository. Include:

- The objective and intended behavior.
- The exact files/modules likely to change.
- The architecture and data/control flow.
- Key implementation steps in logical order.
- Interfaces/types/contracts affected.
- UI/UX implications where relevant.
- Validation and error handling.
- Edge cases and backwards-compatibility considerations.
- The tests that must be added or modified.

Distinguish clearly between existing code you verified and changes you are proposing. Prefer the smallest clean change that fully solves the problem and follows existing patterns; do not introduce unnecessary abstractions, dependencies, refactors, or speculative improvements.

## Sanity-check before presenting

Before presenting the final plan, sanity-check it against the original goal, the discovered codebase, and the answers to your clarification questions. Call out any remaining assumption that genuinely cannot be resolved.

The final plan must be specific enough that another engineer could implement it without needing to rediscover the architecture or make important product decisions themselves.

## Entering plan mode

Use this skill's investigation and clarification steps first. Once ready to present the plan for approval, switch into plan mode (EnterPlanMode) rather than presenting it as plain text, unless already in plan mode.
