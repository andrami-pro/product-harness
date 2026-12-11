---
name: demand-test
description: "A demand test written as a bet before it runs, so the threshold cannot move once numbers come in. Use when the user wants to know whether enough people want something before building it, or plans a landing page, waitlist or pre-order."
metadata:
  adapted-from: "brainstorm-experiments-new, github.com/phuryn/pm-skills, MIT, Pawel Huryn"
---

# Demand test

A **demand test** measures whether enough people want a thing before it is built. It is written as a bet first: the threshold is fixed while nobody knows the result.

## Writing the test

1. State the hypothesis as "at least X% of Y will do Z". Y is a group you can reach and count. Z is an action that costs them money, time or reputation: a pre-order, a deposit, a booked call. Stated interest ("I would use that") is the weakest Z there is; name it as such when it is all the test can get.
2. Pick the cheapest test that produces Z: a landing page with a pre-order, a waitlist with a deposit, the service delivered by hand, an email to existing customers. X is the user's call: ask for it.
3. Write the bet with the `product-bet` skill:
   - `Metric`: share of Y who did Z.
   - `Target`: `>= X%`.
   - `Check on`: the day the test ends.
   - `Source`: the file the counts will be exported to.
   - `If missed`: what will not be built.
   - Evidence: quotes from interviews, or `- none: hunch`. A market report or another company's rate is a hunch here: only this test's numbers describe this audience.
4. Ask the user to commit the bet before the first visitor arrives. The commit date is the proof the threshold came first.
5. Run the bet gate.

The test is written when the bet gate exits 0 and the bet is committed.

## Reading the result

On `Check on`, export the counts to `Source` and grade the bet as `product-bet` describes. A miss passes the gate. Then tell the user what `If missed` commits them to.

## Blind spots

- The sample: 12% of visitors from an ad says little about the customers you already have.
- A `Target` edited after the numbers came in. Git history shows it; the gate does not look.
- A sign-up is not a payment, and a payment is not a renewal.
