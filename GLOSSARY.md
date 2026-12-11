# Glossary

**Decision**: a point in product work where someone chooses: is there demand, did the test pass, is it worth continuing. Agents can prepare a decision; a person makes it.

**Bet**: one product decision written so reality can grade it, with a metric, a target, a date and what happens on a miss. One file in `docs/bets/`. _Avoid_: assumption, hypothesis, when you mean the file.

**Evidence**: a line in a bet linking a quote to its source. A quote is an exact copy of words in that source.

**Hunch**: evidence that says there is none: `- none: hunch`. Allowed, and warned about.

**Owner**: the person answerable for a bet.

**Approver**: the person who signs an irreversible bet. Someone other than the Owner.

**Reversible**: whether a bet can be undone at no real cost. `no` means deleting data, spending money, or anything else that is costly to undo.

**Check on**: the date a bet is due for grading.

**Actual**: the number read from the bet's Source on that date, or `void: reason`.

**Grade**: compare Actual with Target. Code does this, and the result is hit or missed.

**Void**: a bet that can no longer be measured. It clears the bet and stays on the scoreboard.

**Silence**: a bet past its Check on with no Actual. The one way a bet fails after the fact.

**Scoreboard**: the gate's last line: `2 hit, 3 missed, 1 void, 3 open`.

**Not verified**: a check that could not run. Never reported as a pass.

**Gate**: a check that decides by exit code. Here, `check.mjs`.

**Harness**: everything around the model that makes the work come out right.

**Stage**: one of the six parts of the product cycle this repo follows: observe, bet, test demand, prototype, ship, learn.

**Transcript**: the raw record of an interview, saved in the repo as text. The only thing a quote is checked against.

**Notes**: one file per interview, pointing at its transcript. Anything between quote marks in it is read as the customer's words.

**Grill**: an interview of the user, in rounds, before a bet is written.

**Demand test**: a test of whether enough people want a thing, written as a bet before it runs.

**Prototype**: throwaway code that answers one written question.

**Hand-off**: turning one approved bet into tickets for a build loop.

**Ticket**: one file a build loop can run, with its blockers, its door and its review level.

**Door**: `one-way` when a ticket is costly to undo, `two-way` otherwise. A one-way door is signed by a person.

**Review**: how closely a person reads what a ticket produced: `core` in full, `known` skimmed, `periphery` left to the build loop.

**Readout**: what an A/B test showed, with the arithmetic done by a script.

**Blind spot**: something a skill or its gate does not detect. Every skill lists its own.
