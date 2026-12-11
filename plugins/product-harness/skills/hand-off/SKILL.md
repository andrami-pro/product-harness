---
name: hand-off
description: "Turn an approved bet into tickets a build loop can run, each naming its door and how closely a person reads the result. Use when the user wants to build an approved bet, or asks for tickets."
metadata:
  adapted-from: "to-tickets and the Merge Danger section of pr, github.com/mattpocock/skills, MIT, Matt Pocock; pr credits show-me, github.com/humanlayer/skills, MIT, Dex Horthy"
---

# Hand-off

A **hand-off** turns one approved bet into **tickets**: one file each, `docs/tickets/<bet-slug>/NN-slug.md`, shaped like `templates/ticket.md`. A build loop reads `Status` and `Blocked by`; a person reads `Door` and `Review`.

## Writing the tickets

1. Read the bet. Its `Status` is `approved`, or the hand-off waits for the person who approves it.
2. Slice the work into tickets. Each one delivers behaviour a person can see or verify on its own, cuts through every layer it needs, and fits one fresh context window. Number them in dependency order.
3. Show the user the breakdown: title, blockers, what each ticket delivers. Iterate until they approve it.
4. Fill each ticket's fields:
   - `Door`: `one-way` when the ticket deletes data, spends money, writes to customers or is costly to roll back; `two-way` otherwise.
   - `Signed by`: on a one-way door, the person who answers for it. Ask who; an empty field is the honest value until they say.
   - `Review`: `core` when a person reads the whole diff (money, access, personal data, anything behind a one-way door); `known` when a person skims familiar ground; `periphery` when the build loop's own review is enough.
5. Write `## What to build` from the user's side of the screen, and `## Acceptance` as checkboxes a reviewer can tick. Leave file paths out: they go stale.
6. Run the gate.

The hand-off is done when the gate exits 0.

## The gate

From the repo root:

```bash
node <this skill's folder>/check-tickets.mjs docs/tickets/<bet-slug>
```

- Exit 0: every ticket names an approved bet, a door and a review level; every one-way door is signed; every blocker exists.
- Exit 1: a `FAIL` line needs a fix. A missing signature is the user's to give.
- Exit 2: the folder holds no tickets. Report it as not verified.

The last line counts the doors: `2 tickets, 1 one-way door, 1 to read in full`.

## Blind spots

- Whether a ticket says what the user meant.
- `Signed by` is text, and an agent can write it too.
- A ticket marked `two-way` that is not.
- Blockers that form a cycle. The build loop reports those.
