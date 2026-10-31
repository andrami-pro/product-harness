# product-harness

A gate for product decisions, for product managers who work in a repo with a coding agent.

Coding agents made building cheap, and code has tests, a preflight and a reviewer around it. Product decisions get checked too, through discovery, evals and A/B tests, but late, at the cost of people's time, and with nothing like a compiler. I run a harness for building, published as [harness-audit](https://github.com/andrami-pro/harness-audit); this repo starts the same idea for deciding what to build. It teaches no frameworks and builds nothing.

v0.1 is one skill and one gate.

## A bet

A bet is a product decision written so reality can grade it.

```markdown
# 04 — Usage-based pricing

Status: approved
Owner: ana
Approved by: ben
Reversible: no
Metric: net revenue retention of the pilot cohort
Source: docs/evidence/pilot-retention.csv
Baseline: 96%
Target: >= 104%
Check on: 2027-01-15
If missed: move the pilot back to seats at renewal
Actual:

## Evidence

- "I would pay for what we use, not for seats." | docs/interviews/p2.md
```

## The gate

```text
$ node check.mjs docs/bets
FAIL 01-invented-quote.md: quote not found in docs/interviews/p1.md: "Everyone here would switch to annual tomorrow."
FAIL 02-no-approver.md: Approved by is empty on an irreversible bet
WARN 03-silent-overdue.md: evidence is a hunch
FAIL 03-silent-overdue.md: overdue since 2026-10-15: fill Actual, or write "Actual: void: reason"
0 hit, 0 missed, 0 void, 3 open
```

It fails a bet when:

- a required field is missing or invalid;
- a quote is not in its local source, word for word;
- an approved irreversible bet has no approver, or its owner signed it;
- its date has passed with no Actual;
- its Actual is neither a number nor `void: reason`.

A missed bet passes: somebody looked, and the bet was wrong. The gate objects when nobody looked. An overdue bet clears with one line, `Actual: void: reason`, and a decision resting on intuition can say so with `- none: hunch`.

Code computes hit or missed. Every run ends on a scoreboard: `1 hit, 1 missed, 1 void, 1 open`.

Exit 0 is pass and 1 is fail. Exit 2 is not verified: a quote behind a URL, a number the script could not find, a folder with no bets. A check that could not run is never reported green.

Try it on the examples:

```bash
cd examples/acme && node ../../plugins/product-harness/skills/product-bet/check.mjs docs/bets --today 2026-11-02
cd ../broken && node ../../plugins/product-harness/skills/product-bet/check.mjs docs/bets --today 2026-11-02
```

## Install

Any agent that reads `SKILL.md` folders: copy the folder. Tested on Pi.

```bash
cp -R plugins/product-harness/skills/product-bet <your agent's skills folder>/
```

Claude Code:

```text
/plugin marketplace add andrami-pro/product-harness
/plugin install product-harness@product-harness
```

The gate needs Node.js 20 or later and nothing else.

## What this is not

It is not a framework pack. For discovery, prioritization and PRD methods, use [phuryn/pm-skills](https://github.com/phuryn/pm-skills) or [deanpeters/Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills). Bets sit next to whatever you write there.

It does not build. For that side, see [harness-audit](https://github.com/andrami-pro/harness-audit).

## Known holes

- Moving a date forward is not detected.
- `Approved by` is text, and an agent can write it too.
- A quote match proves the words are in the file, not that the file is a real interview.

## Read more

- [PRD-000](docs/prds/PRD-000-foundations.md): the problem, the map, what comes next.
- [Constitution](docs/constitution.md): what will not change.
- [Glossary](GLOSSARY.md): the words this repo uses.

## Contributing

Run `node scripts/validate.mjs` before a pull request. Every new rule starts with a failing test. Examples stay fictional.

## License

MIT. Maintained by [Andrés Ramírez](https://andrami.pro).
