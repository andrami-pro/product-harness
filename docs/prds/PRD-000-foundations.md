---
id: PRD-000
title: "Foundations and first gate"
status: draft
created: 2026-10-30
updated: 2026-10-30
---

# Foundations and first gate

## Problem

Coding agents made building cheap. Building already has a harness around it: tests, preflight, an independent reviewer, a rubric. Deciding what to build has checks of its own, such as discovery, evals and A/B tests, but they come late, cost people's time, and have nothing like a compiler.

An agent can summarize an interview and invent a quote. A success prediction can sit in a backlog for months without anyone grading it. An irreversible change can go out on one person's word. Skill packs run while the document is being written, and nothing runs weeks later, when the date passes.

## Who it is for

Product managers who work in a repo with a coding agent such as Claude Code or Pi, with engineers or alone, and founders doing that job. The PM who does not build is included: Owner and Approver are separate fields.

## The map

Product work alternates steps that produce something and decisions. Agents take on more of the first. This repo works on the second.

```mermaid
flowchart LR
  O[Observe] --> B[Bet]
  B --> P[Probe]
  P --> D{Decide}
  D --> H[Hand off]
  H --> S[Ship]
  S --> G{Grade}
  G --> R[Retro]
  R --> O
```

v0.1 covers Bet and Grade.

## What v0.1 ships

One skill, `product-bet`: a bet template, instructions for the agent, and `check.mjs`.

The gate fails a bet when:

- a required field is missing or invalid;
- a quote is not in its local source;
- an approved irreversible bet has no Approver, or its Owner approved it;
- its Check on has passed with no Actual;
- its Actual is neither a number nor `void: reason`.

It reports not verified when a source is a URL or not text, when an Actual does not appear in its Source, or when it found no bets. It warns on a hunch, an empty Baseline, a Check on beyond 180 days, or more than a third of bets void.

## Decisions

- D1. Gates, not frameworks. See `docs/decisions/0001-gates-not-frameworks.md`.
- D2. A missed bet passes. Silence fails.
- D3. Bets are plain-line files. See `docs/decisions/0002-plain-line-bets.md`.
- D4. The script lives in the skill folder, because a skill folder is the one shape that ports to any agent with `cp -R`.
- D5. Three exit states: 0 pass, 1 fail, 2 not verified.
- D6. The agent drafts; a person approves. The skill leaves every bet as `draft`.
- D7. The hand-off to the build harness goes through files. See `docs/decisions/0003-hand-off-through-files.md`.

## The objection

The strongest case against this: an ungraded backlog is a motivation problem, not a tooling one. Grading pays nothing today and records being wrong, and the first untimely red gets the script deleted.

The answer is in the design. A miss passes. An overdue bet clears with one line, `Actual: void: reason`. A hunch is allowed, so nobody needs to fake a quote. Every run prints the scoreboard, so looking costs one command.

## Known holes

- Moving `Check on` forward is not detected.
- `Approved by` is text, and an agent can write it too.
- A quote match proves the words are in the file. It does not prove the file is a real interview.

## Success looks like

- A PM writes a first bet and runs the gate in under ten minutes, on Claude Code and on Pi.
- An invented quote fails in every release, by test.
- Each rule has a test that goes red when the rule is removed.

## Out of scope for v0.1

Hooks, CI, model calls, URL fetching, Jira or Linear, ticket generation, framework content, per-person scores, checks on PRDs and ADRs.

## What comes next

- Hand-off: turn an approved bet into tickets the build harness can run.
- Evidence: a place for interviews and analytics exports, so quotes have something to point at.
- Retro: read graded bets, and ask what a run of misses says about how the team decides.
