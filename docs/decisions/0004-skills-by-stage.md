# 0004. Skills by stage, each with its check or its blind spots

Status: accepted, 2026-11-19

## Context

[0001](0001-gates-not-frameworks.md) kept this repo to one gate and sent readers to other packs for everything else. Writing up the whole product cycle, stage by stage, showed the cost: at five of the six stages the reader was handed a skill written for another purpose, with no word on what verifies its output.

The packs in question are MIT: `phuryn/pm-skills`, `phuryn/product-engineering` and `mattpocock/skills`.

## Decision

The repo ships one skill per stage of the product cycle. Each ends on two things: the check that verifies its output, or the statement that nothing does, and a list of blind spots. A skill adapted from another pack is rewritten around that check, names its source in its frontmatter and in `CREDITS.md`, and the source's licence text sits in `licenses/`.

What 0001 ruled out stays out: the repo teaches no framework, and it builds nothing.

## Consequences

Seven skills to maintain instead of one, and three more scripts. Two skills, `grill` and `prototype-question`, have no check at all and say so. Each new model reopens whether a skill still earns its place; `docs/with-without.md` is how that is tested.

`deanpeters/Product-Manager-Skills` declares no standard licence, so nothing is adapted from it.
