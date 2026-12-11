---
name: grill
description: "Grill a product decision before it becomes a bet, to surface what the user has not thought to say. Use when the user brings an idea, a feature request or a should-we-build question, or asks to be grilled."
metadata:
  adapted-from: "grilling, github.com/mattpocock/skills, MIT, Matt Pocock; claim kinds from propose, github.com/phuryn/product-engineering, MIT, Pawel Huryn"
---

# Grill

Interview the user relentlessly until every field of a bet can be filled from something they said or something you read. An agent knows only what it was told, and the grill is where the untold gets said.

Work in **rounds**. The **frontier** is every question you can ask now without guessing at an answer you have not heard. Ask the whole frontier in one round: number each question, give your recommended answer, and word it so "yes" accepts that answer. Wait for the answers, recompute the frontier, ask the next round.

## What the rounds settle

- Who has the problem and what they do about it today. Doing nothing and the manual workaround always count among the alternatives.
- What has to be true for this to be worth building, and which of those is weakest.
- The bet's fields: Metric, Baseline, Target, Check on, If missed, Reversible, and who approves when it is not.
- What nobody thinks to ask for: security, access, personal data, running cost, deployment.

## Facts are yours, decisions are the user's

Read the repo, the notes in `docs/interviews/notes/` and the evidence files before each round. A question a file answers is yours to answer. Put each decision to the user and wait.

## Mark every claim by kind

| Kind | Example | Used as |
|---|---|---|
| Quote | "I export it every Friday", with its file | evidence |
| The user's decision | "we start with schools" | recorded, not argued with |
| The user's assertion | "schools will pay" | a hypothesis, sourced to the user |
| Your inference | "they pay for a similar tool, so they may pay" | marked as yours, with what it rests on |

Say plainly where the evidence and the user's idea disagree.

## One vocabulary

When one word is used for two things, or two words for one thing, stop and settle it with the user. Write the chosen word in `GLOSSARY.md`, one line, and use only that word from then on.

## Done

The grill is done when the frontier is empty: every bet field has an answer, or is named as open. Summarize, and write the bet with the `product-bet` skill once the user confirms the summary.

## Blind spots

Nothing checks a grill. A confident answer is still the user's assertion, and a question nobody asked leaves no trace. The bet's gate later checks quotes and dates only.
