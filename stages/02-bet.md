# 2. Understand the problem and bet

**The agent** compares five directions as a background task, and asks the questions nobody thought to ask.

**A person decides** whether the thing is worth wanting, and writes that answer down before seeing a prototype.

**The risk:** a decision with no date. Nobody comes back to look.

## Skills: [`grill`](../plugins/product-harness/skills/grill/SKILL.md), then [`product-bet`](../plugins/product-harness/skills/product-bet/SKILL.md)

`grill` interviews you in rounds until every field of a bet has an answer, marks each claim as a quote, your decision, your assertion or its own inference, and settles the vocabulary. `product-bet` writes the bet and runs the gate. [The bet file, field by field](../docs/bet-file.md).

```text
Grill me on this idea: <one paragraph>. When we are done, write the bet with the product-bet skill and run the gate.
```

## Blind spots

Nothing checks the grill. The gate checks that a bet was followed to its date, not that it was a good bet. It does not see a date moved forward or a target edited afterwards; git history does.
