# product-harness

Skills for product managers who work in a repo with a coding agent: one per stage of the product cycle, each saying what checks it and what it does not detect.

Coding agents made building cheap, and code has tests, a preflight and a reviewer around it. Product decisions get checked too, through discovery, evals and A/B tests, but late, at the cost of people's time, and with nothing like a compiler. I run a harness for building, published as [harness-audit](https://github.com/andrami-pro/harness-audit); this repo is the same idea for deciding what to build. It teaches no frameworks and builds nothing.

## Six stages

| Stage | Skill | Checked by |
|---|---|---|
| [1. Observe and plan](stages/01-observe.md) | `interview-notes` | a script: every quote is in the transcript |
| [2. Understand the problem and bet](stages/02-bet.md) | `grill`, `product-bet` | `grill`: nothing. `product-bet`: the bet gate |
| [3. Test demand](stages/03-demand.md) | `demand-test` | the bet gate, on a bet committed before the test |
| [4. Prototype and validate](stages/04-prototype.md) | `prototype-question` | nothing |
| [5. Build and ship](stages/05-ship.md) | `hand-off` | a script: approved bet, signed one-way doors |
| [6. Learn and repeat](stages/06-learn.md) | `ab-readout`, `product-bet` | a script does the arithmetic; the bet gate grades |

Each stage page says what the agent does, what a person decides, the risk, and gives a prompt to copy.

## A bet

A bet is a product decision written so reality can grade it: a metric, a target, a date, and what happens on a miss.

```markdown
Metric: net revenue retention of the pilot cohort, six months after the switch
Target: >= 104%
Check on: 2027-06-30
If missed: stop the rollout to the other cohorts
Actual:
```

[The whole file, field by field](docs/bet-file.md).

## The gates

```text
$ node check.mjs docs/bets
FAIL 01-invented-quote.md: quote not found in docs/interviews/p1.md: "Everyone here would switch to annual tomorrow."
FAIL 02-no-approver.md: Approved by is empty on an irreversible bet
WARN 03-silent-overdue.md: evidence is a hunch
FAIL 03-silent-overdue.md: overdue since 2026-10-15: fill Actual, or write "Actual: void: reason"
0 hit, 0 missed, 0 void, 3 open
```

A missed bet passes: somebody looked, and the bet was wrong. The gate objects when nobody looked. An overdue bet clears with one line, `Actual: void: reason`, and a decision resting on intuition can say so with `- none: hunch`.

Three more scripts follow the same rules:

- `check-quotes.mjs` fails interview notes that quote a sentence the transcript does not hold.
- `check-tickets.mjs` fails a ticket whose bet nobody approved, and a one-way door nobody signed.
- `abtest.mjs` computes an A/B test, and refuses to answer when the visitors did not split as planned.

Exit 0 is pass and 1 is fail. Exit 2 is not verified: a quote behind a URL, a number the script could not find, an empty folder. A check that could not run is never reported green.

Try them on the examples:

```bash
S=$PWD/plugins/product-harness/skills
cd examples/acme
node $S/product-bet/check.mjs docs/bets --today 2026-11-19
node $S/interview-notes/check-quotes.mjs docs/interviews/notes
node $S/hand-off/check-tickets.mjs docs/tickets/04-usage-based-pricing
node $S/ab-readout/abtest.mjs --control 500/10000 --variant 560/10050
```

`examples/broken` holds one file per rule, each failing on its own.

## Install

Any agent that reads `SKILL.md` folders: copy the folders you want. Each one carries its own script.

```bash
cp -R plugins/product-harness/skills/* <your agent's skills folder>/
```

Claude Code:

```text
/plugin marketplace add andrami-pro/product-harness
/plugin install product-harness@product-harness
```

The scripts need Node.js 20 or later and nothing else. `product-bet` has been tried on Pi; the other six have not been tried outside this repo's tests yet. [What has been run, and how to test a skill with and without it](docs/with-without.md).

## What this is not

It is not a framework pack. For discovery, prioritization and PRD methods, see [phuryn/pm-skills](https://github.com/phuryn/pm-skills) or [deanpeters/Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills).

It does not build. For specs, implementation and review, see [mattpocock/skills](https://github.com/mattpocock/skills) and [harness-audit](https://github.com/andrami-pro/harness-audit).

## Blind spots

Every skill ends on its own list. The three that matter most:

- A date moved forward, or a target edited afterwards, is not detected. Git history shows both.
- `Approved by` and `Signed by` are text, and an agent can write them too.
- A quote match proves the words are in the file, not that the file is a real interview.

The gates check that a decision was followed to its date. They do not say it was a good one.

## Read more

- [PRD-000](docs/prds/PRD-000-foundations.md) and [PRD-001](docs/prds/PRD-001-skills-by-stage.md): the problem, what ships, the known holes.
- [Constitution](docs/constitution.md): what will not change.
- [Glossary](GLOSSARY.md): the words this repo uses.

## Contributing

Run `node scripts/validate.mjs` before a pull request. Every new rule starts with a failing test. Every skill ends on `## Blind spots`. Examples stay fictional.

## Credits and license

Six skills started from work by Pawel Huryn and Matt Pocock: see [CREDITS.md](CREDITS.md). MIT. Maintained by [Andrés Ramírez](https://andrami.pro).
