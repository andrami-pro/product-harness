---
id: PRD-001
title: "Skills by stage"
status: draft
created: 2026-11-19
updated: 2026-11-19
---

# Skills by stage

## Problem

v0.1 covered two steps of the map in [PRD-000](PRD-000-foundations.md), Bet and Grade. For the rest, a product manager was sent to skill packs written for other purposes. Those skills produce a document and stop: none says what verifies the document, or what would go unnoticed.

## Who it is for

The same reader as PRD-000, now across the whole cycle.

## What v0.2 ships

One skill per stage, and a page per stage in `stages/` with a prompt to copy.

| Stage | Skill | Checked by |
|---|---|---|
| 1. Observe and plan | `interview-notes` | `check-quotes.mjs`: every quoted span is in the transcript |
| 2. Understand the problem and bet | `grill`, `product-bet` | `grill`: nothing. `product-bet`: `check.mjs` |
| 3. Test demand | `demand-test` | the bet gate, on a bet committed before the test |
| 4. Prototype and validate | `prototype-question` | nothing |
| 5. Build and ship | `hand-off` | `check-tickets.mjs`: approved bet, door, signature, review level, blockers |
| 6. Learn and repeat | `ab-readout`, `product-bet` | `abtest.mjs` does the arithmetic; the bet gate grades |

Also: `docs/bet-file.md`, the bet explained field by field; `CREDITS.md` and `licenses/`; `docs/with-without.md`.

## Decisions

- D8. One skill per stage, each with its check or its blind spots. See `docs/decisions/0004-skills-by-stage.md`.
- D9. Every skill ends on a `## Blind spots` section. The repo gate fails a skill without one.
- D10. Each script lives in its skill's folder and shares no code with the others, so any one folder still ports with `cp -R`.
- D11. A script that could not judge says not verified: a transcript behind a URL, a broken traffic split, an empty folder.
- D12. A ticket carries `Door` and `Review`. A one-way door needs a signature; `Review` says whether a person reads the whole diff, skims it, or leaves it to the build loop.
- D13. The model does no arithmetic in an A/B readout. Every number comes from the script's output.

## Known holes

- `grill` and `prototype-question` have no check.
- `Signed by` is text, like `Approved by`.
- A `Target` edited after a demand test is not detected.
- `abtest.mjs` reads conversion rates only, and cannot see a test stopped early.
- The skills' wording is untested: no with-and-without comparison has been run, and only `product-bet` has been tried on Pi.
- The ticket format has not been run through a build loop end to end.

## Success looks like

- Each of the six stage prompts runs to its gate on Claude Code, Pi and OpenCode.
- An invented quote in interview notes fails in every release, by test.
- Each skill has one with-and-without comparison on record.

## Out of scope for v0.2

Specs and implementation (the build harness has them), retro across graded bets, hooks, CI, model calls, URL fetching, Jira or Linear, per-person scores.
