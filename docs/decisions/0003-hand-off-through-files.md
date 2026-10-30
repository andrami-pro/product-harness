# 0003. The hand-off to the build harness goes through files

Status: accepted, 2026-10-30

## Context

Once a bet is approved, someone builds it. [`harness-loops`](https://github.com/andrami-pro/harness-audit) already runs spec and tickets to a merge, and plugins cannot read each other's files.

## Decision

This repo owns no implementer, reviewer or build loop. When hand-off arrives, it writes tickets in the format the build harness reads, into the project's own repo. Neither side depends on the other's install.

## Consequences

Any build loop that reads those files can take the work. v0.1 does not generate tickets yet.
