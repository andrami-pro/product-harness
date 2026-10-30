# Glossary

**Box**: a step that produces something: a prototype, a spec, code, a report. Agents take these on.

**Diamond**: a step that decides something: is there demand, did the test pass, is it worth continuing. Diamonds stay with people. They come from a flowchart: boxes make, diamonds choose.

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
