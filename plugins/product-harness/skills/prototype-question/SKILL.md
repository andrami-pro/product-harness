---
name: prototype-question
description: "A throwaway prototype that answers one written question. Use when the user wants to prototype, mock up or try an idea before building it."
metadata:
  adapted-from: "prototype, github.com/mattpocock/skills, MIT, Matt Pocock"
---

# Prototype question

A **prototype** is throwaway code that answers one question. The question, and the answer the user expects, are written before any code exists: a convincing prototype makes every hypothesis look obvious afterwards.

## Before building

1. Copy `templates/question.md` to `docs/prototypes/NN-slug.md` with the next free number.
2. Fill `Question` and `Kind`:
   - `feasibility`: can it be built? An API, a data access, a cost per user.
   - `usability`: can people use it? Answered by watching users, never by the builder.
   - `logic`: does this state model hold on the awkward cases?

   "Do people want it?" is a demand question: write it with the `demand-test` skill.
3. Ask the user for `Expected answer` and `Changes the decision if`, and record them in their words.

Building starts when those four fields are filled.

## Building

- Work on a branch away from main, with "prototype" in its name.
- One command starts it, or one HTML file opens it.
- State lives in memory. A database is used only when persistence is the question.
- Skip tests, error handling and polish. Show the full state after every action.

## After

Write `Answer` and `Decided` in the question file and commit that file to main. Main keeps the decision; the branch keeps the code.

## Blind spots

Nothing checks this skill. A prototype that works proves the thing can be built. It says nothing about whether people can use it until users have been watched, and nothing about whether anyone wants it.
