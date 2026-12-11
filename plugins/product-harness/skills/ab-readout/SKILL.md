---
name: ab-readout
description: "Read an A/B test on a conversion rate with a script doing the arithmetic. Use when the user has A/B or split test results, or asks whether a variant won."
metadata:
  adapted-from: "ab-test-analysis, github.com/phuryn/pm-skills, MIT, Pawel Huryn"
---

# A/B readout

An **A/B readout** says what a test showed. A script does the arithmetic, and the rule written before the test says what to do with it.

## Reading a test

1. Find what was fixed before the test, in its bet or by asking: the primary metric, the smallest difference worth acting on, the planned split, the planned end date, and what happens on a miss. When none of it was written beforehand, say so in the readout's first line.
2. Take conversions and visitors per arm from the export file.
3. Run the script and paste its output unchanged. Every number in the readout comes from that output.
4. On exit 2, stop: report the test as not verified, with the script's reason.
5. Ask the user what the script cannot see, and write the answers down:
   - Did the test run whole weeks, to its planned end date?
   - Did a guardrail metric (revenue, refunds, load time) get worse?
6. State the reading and what the rule from step 1 says to do. The decision is the user's.

The readout is done when it holds the script's output, the two answers and the decision.

## The script

```bash
node <this skill's folder>/abtest.mjs --control 500/10000 --variant 560/10050 --split 50/50 --min-effect 0.5
```

Counts are conversions/visitors. `--min-effect` is the smallest difference worth acting on, in percentage points.

| Reading | It means |
|---|---|
| `variant ahead` | The whole 95% interval is above zero. |
| `variant behind` | The whole interval is below zero. |
| `no effect of N points or more` | The interval excludes any difference that size. Stop the test. |
| `undecided` | The interval still holds zero. Extend to the planned sample, or accept not knowing. |

Exit 2 is not verified: the visitors did not split as planned, or an arm has too few conversions for this test. Find the cause before reading any number.

## Blind spots

- Peeking: a test stopped the day it looked good overstates the effect.
- Several metrics or segments tried until one wins.
- Novelty: a first-week lift that fades.
- Anything that is not a conversion rate, such as revenue per user.
