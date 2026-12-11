---
name: product-bet
description: "Bet files for product decisions: write one before a decision ships, grade it when its date comes, and run the gate on both. Use when the user decides what to build, keeps or drops a feature, sets a metric or target, reviews a past decision, or asks whether something worked."
---

# Product bets

A **bet** is one product decision written so reality can grade it: a metric, a target, a date, and what happens on a miss. Bets live in `docs/bets/NN-slug.md`, with `templates/bet.md` as their shape.

## Writing a bet

1. Copy `templates/bet.md` to `docs/bets/NN-slug.md` with the next free number.
2. Fill the fields from what the user said and from files you read. Target, `Check on` and `If missed` are the user's call: ask for them.
3. Add one evidence line per quote, `- "exact words" | path`, copied character for character from the source. When the decision rests on intuition, write `- none: hunch`: an honest hunch passes.
4. Leave `Status: draft`. Moving a bet to `approved` is the human's decision. When `Reversible: no`, the human also names an approver other than the Owner.
5. Run the gate.

A bet is written when the gate exits 0, or exits 2 and you reported each NOT VERIFIED line to the user.

## Grading a bet

When `Check on` arrives, read the number from `Source` and write it to `Actual`. When the bet can no longer be measured, write `Actual: void: reason`.

A missed bet passes: the gate computes hit or missed, and being wrong is a result. Then tell the user what `If missed` commits them to.

## The gate

From the repo root:

```bash
node <this skill's folder>/check.mjs docs/bets
```

- Exit 0: every check ran and held.
- Exit 1: a `FAIL` line needs a fix.
- Exit 2: a `NOT VERIFIED` line names something the script could not see, such as a quote behind a URL. Report it as not verified, in those words.

The last line is the scoreboard: `2 hit, 3 missed, 1 void, 3 open`.

## Blind spots

- A `Check on` moved forward, or a `Target` edited after the fact. Git history shows both; the gate does not look.
- `Approved by` is text, and an agent can write it too.
- A quote match proves the words are in the file, not that the file is a real interview.
- Whether the decision was good. The gate checks that it was followed to its date.
