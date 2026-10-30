# product-harness

A harness for the decision side of product work. `plugins/product-harness/skills/product-bet/` is the product: a skill, a template and a gate.

## Commands

- Tests: `node --test tests/check.test.mjs`
- Repo gate: `node scripts/validate.mjs` (exit 0 pass, 1 fail, 2 not verified)

Exit 2 is not a pass: report it as not verified.

## Rules

- `check.mjs` uses the Node standard library only and never touches the network. Its folder must keep working after a plain `cp -R`.
- Write the failing test first in `tests/check.test.mjs`, then the rule.
- Everything in `examples/` is fictional.
- This repo is public: commits in English, no private names in any file. `private-terms.json` holds the terms and stays out of git.
- Frontmatter values containing a colon are quoted.

## Where things are

- `GLOSSARY.md`: the domain words, used the same way in code, docs and conversation.
- `docs/constitution.md`: what cannot change without the maintainer.
- `docs/prds/`: what is being built and why. `docs/decisions/`: why it is built this way.
