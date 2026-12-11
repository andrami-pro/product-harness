# With and without

A skill is kept while it beats the model working without it. Every new model reopens the question.

## When

At each new model you move to, and when a skill starts to feel slow.

## How

1. Pick one real task the skill covers, with its input files.
2. Run it twice in fresh sessions on the same model: once with the skill installed, once with the skill's folder moved out and a one-line prompt asking for the same result.
3. Compare what a reader would compare: did the gate pass first time, how many turns, how much was left for you to fix.
4. Keep the skill when the run with it is better. Retire it when the two are level: the model caught up, and the skill now costs context for nothing.

Write one line per comparison in your own repo: date, model, skill, kept or retired, why.

## What this repo has run

| Skill | Tried on | Compared with and without |
|---|---|---|
| `product-bet` | Pi | not yet |
| `interview-notes`, `grill`, `demand-test`, `prototype-question`, `hand-off`, `ab-readout` | not yet | not yet |

The scripts are covered by tests. The skills' wording is not: this table says how far that has been tried.
