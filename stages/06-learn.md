# 6. Learn and repeat

**The agent** reads the analytics and drafts the report.

**A person decides** to continue or to stop, the rarest decision of the cycle. Generating cost almost nothing, and nobody deletes what cost almost nothing.

**The risk:** an agent can get statistics wrong, and a bet nobody grades.

## Skills: [`ab-readout`](../plugins/product-harness/skills/ab-readout/SKILL.md) and [`product-bet`](../plugins/product-harness/skills/product-bet/SKILL.md)

`ab-readout` reads an A/B test on a conversion rate. A script does the arithmetic and refuses to answer when the visitors did not split as planned. `product-bet` grades each bet on its date: the number goes in `Actual`, code computes hit or missed, and a miss passes.

```text
Read this A/B test with the ab-readout skill: control 500 of 10000, variant 560 of 10050, planned 50/50.
```

```text
Run the bet gate and tell me which bets are due.
```

## Blind spots

The script does not know whether the test was stopped the day it looked good, or how many metrics were tried. The scoreboard counts bets; it says nothing about people.
