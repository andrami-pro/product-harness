# 3. Test demand

**The agent** builds the landing page or the clickable mock-up in an afternoon.

**A person decides** the threshold, before the test runs, and whether the answer is "enough".

**The risk:** building looks faster than checking, so the check gets skipped.

## Skill: [`demand-test`](../plugins/product-harness/skills/demand-test/SKILL.md)

The test is written as a bet: "at least X% of Y will do Z", where Z costs the person something. The bet is committed before the first visitor, and the same gate grades it on its date.

```text
Write a demand test for <idea> with the demand-test skill. Ask me for the threshold.
```

## Blind spots

The gate cannot tell whether the people who saw the test are the people you would sell to. A sign-up is not a payment.
