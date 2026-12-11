# 5. Build and ship

**The agent** works a graph of tickets, with an independent review at each step.

**A person decides** every one-way door: deleting data, spending money, writing to customers.

**The risk:** reading every diff with the same attention, which ends in reading none of them properly.

## Skill: [`hand-off`](../plugins/product-harness/skills/hand-off/SKILL.md)

One approved bet becomes tickets. Each names its door (one-way or two-way) and its review level: `core` is read in full, `known` is skimmed, `periphery` is left to the build loop's own review. A script fails a one-way door nobody signed and a ticket whose bet nobody approved.

```text
Hand off docs/bets/04-usage-based-pricing.md with the hand-off skill. Show me the breakdown before writing the tickets.
```

The tickets are plain files with `Status` and `Blocked by` lines. The two lines are the ones [harness-loops](https://github.com/andrami-pro/harness-audit) reads from a folder of tickets; a full run through it has not been tried yet. This repo builds nothing.

## Blind spots

`Signed by` is text, and an agent can write it too. The script cannot tell a ticket marked two-way that is not.
