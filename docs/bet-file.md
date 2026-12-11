# The bet file

A bet is one product decision written so reality can grade it. It is a plain text file in your own repo, `docs/bets/NN-slug.md`. This one is invented:

```markdown
# 04 — Usage-based pricing

Status: approved
Owner: ana
Approved by: ben
Reversible: no
Metric: net revenue retention of the pilot cohort, six months after the switch
Source: docs/evidence/pilot-retention.csv
Baseline: 96%
Target: >= 104%
Check on: 2027-06-30
If missed: stop the rollout to the other cohorts
Actual:

## Evidence

- "I would pay for what we use, not for seats." | docs/interviews/p2.md
```

## Field by field

| Field | What goes in it |
|---|---|
| `Status` | `draft` or `approved`. An agent leaves `draft`; a person approves. |
| `Owner` | Who answers for the bet. |
| `Approved by` | On an irreversible bet, someone other than the Owner. |
| `Reversible` | `no` when undoing it is costly: data deleted, money spent, customers told. |
| `Metric` | What is measured, in words. |
| `Source` | The file the number will be read from. |
| `Baseline` | The metric today. |
| `Target` | A comparator and a number: `>= 104%`. |
| `Check on` | The date someone comes back to look. |
| `If missed` | What happens when the target is missed, decided now. |
| `Actual` | Empty until the date. Then the number, or `void: reason` when it can no longer be measured. |
| `## Evidence` | One line per quote, `- "exact words" \| file`, or `- none: hunch` for an intuition. |

The keys stay in English: the script reads them as written. The values are yours, in any language.

## What to do with it

1. Copy [the template](../plugins/product-harness/skills/product-bet/templates/bet.md) into `docs/bets/` and fill it before the next prototype.
2. Run the gate: `node <skill folder>/check.mjs docs/bets`.
3. On `Check on`, write the number in `Actual` and run the gate again. It prints hit or missed.

## What the gate checks

- Every required field is there and valid.
- Every quote is in its local source, word for word.
- An approved irreversible bet has an approver other than its owner.
- An approved bet past its date has an `Actual`.
- When `Source` is a local file, the number in `Actual` appears in it.

A missed bet passes: somebody looked, and the bet was wrong. The gate fails silence, a date gone by with no result. What it could not check, such as a quote behind a URL, it reports as not verified, never as a pass. This example draws a warning as well: its date is more than 180 days away.

## What it does not detect

- A `Check on` moved forward, or a `Target` edited afterwards. Git history shows both.
- An `Approved by` written by an agent. The field is text.
- A source that is not a real interview. A match proves the words are in the file. Point evidence at the raw transcript, not at an agent's summary.
- Whether the decision was good. The gate checks that it was followed to its date.

The example lives in [`examples/acme`](../examples/acme/docs/bets/04-usage-based-pricing.md), next to three graded bets.
