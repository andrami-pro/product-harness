---
name: interview-notes
description: "Interview notes whose every quote is checked against the transcript. Use when the user has an interview transcript to summarize, or asks what a customer said."
metadata:
  adapted-from: "summarize-interview, github.com/phuryn/pm-skills, MIT, Pawel Huryn"
---

# Interview notes

**Notes** are one file per interview, `docs/interviews/notes/<name>.md`, shaped like `templates/notes.md`. The **transcript** is the raw record of what was said, saved in the repo as text. The notes point at it with `Source:`.

## Writing notes

1. Read the whole transcript. When there is only a recording or a link, ask for the text to be saved in the repo first: a quote behind a URL stays not verified.
2. Copy `templates/notes.md` to `docs/interviews/notes/<name>.md`. Fill `Source` with the transcript's path.
3. Under `## Quotes`, copy the sentences that carry the interview, character for character. Anything between quote marks, anywhere in the file, is read as the customer's words: keep your own wording outside quote marks.
4. Under `## What we heard`, write what the person does today, what it costs them and what they already tried. Put a past action ("exports it to a spreadsheet every Friday") ahead of a stated wish ("would pay for").
5. Under `## Not asked`, list what the interview left open, for the next one.
6. Run the gate.

Notes are written when the gate exits 0, or exits 2 and you reported each NOT VERIFIED line to the user.

## The gate

From the repo root:

```bash
node <this skill's folder>/check-quotes.mjs docs/interviews/notes
```

- Exit 0: every quoted span is in its transcript, word for word.
- Exit 1: a `FAIL` line names a quote that is not there. Replace it with the real sentence, or remove the quote marks and move the line to `## What we heard`.
- Exit 2: a `NOT VERIFIED` line names a transcript the script could not read. Report it as not verified, in those words.

## Blind spots

- The transcript itself: nothing checks that it is a real interview.
- The choice of quotes: three true sentences can misrepresent an hour.
- `## What we heard` is unquoted, so it is unchecked. Reread it against the transcript.
- A quote cut short can reverse its meaning and still match.
