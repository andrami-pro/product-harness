# 0002. Bets are plain-line files

Status: accepted, 2026-10-30

## Context

The gate needs fields it can parse with no dependency. YAML needs a parser, and hosts disagree on how strict to be. The build harness this repo hands off to already uses plain `Key: value` lines in its tickets.

## Decision

A bet is Markdown: a `# NN — Title` heading, plain `Key: value` lines, then `## Evidence` with one line per quote.

## Consequences

Regular expressions parse it, a person reads it without tooling, and diffs stay clean. Nested data does not fit, so a field that needs nesting needs a new section instead.
