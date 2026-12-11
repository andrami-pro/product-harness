# product-harness

Skills for the decision side of product work, one per stage of the product cycle. `plugins/product-harness/skills/` is the product: seven skill folders, four of them with a script.

## Commands

- Tests: `node --test tests/*.test.mjs`
- Repo gate: `node scripts/validate.mjs` (exit 0 pass, 1 fail, 2 not verified)

Exit 2 is not a pass: report it as not verified.

## Rules

- Each script uses the Node standard library only and never touches the network. Its skill folder must keep working alone after a plain `cp -R`, so scripts share no code.
- Write the failing test first in `tests/<script>.test.mjs`, then the rule.
- Every `SKILL.md` ends on `## Blind spots`. A skill adapted from another pack names its source in `metadata.adapted-from` and in `CREDITS.md`.
- Everything in `examples/` is fictional. Tests read `examples/`; they never write there.
- This repo is public: commits in English, no private names in any file. `private-terms.json` holds the terms and stays out of git.
- Frontmatter values containing a colon are quoted.

## Where things are

- `stages/`: one page per stage, for people. `docs/bet-file.md`: the bet explained field by field.
- `GLOSSARY.md`: the domain words, used the same way in code, docs and conversation.
- `docs/constitution.md`: what cannot change without the maintainer.
- `docs/prds/`: what is being built and why. `docs/decisions/`: why it is built this way.
