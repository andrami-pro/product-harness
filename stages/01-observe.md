# 1. Observe and plan

**The agent** reads support tickets, interview transcripts, usage data and the code, and hands back a summary in minutes.

**A person decides** which problem is worth the next weeks.

**The risk:** a summary can hold a sentence nobody said, and an invented quote does not show on rereading.

## Skill: [`interview-notes`](../plugins/product-harness/skills/interview-notes/SKILL.md)

One notes file per interview. A script checks that every quoted span is in the transcript, word for word.

```text
Write the notes for docs/interviews/p4.md with the interview-notes skill, then run its gate.
```

Without skills support, replace "with the interview-notes skill" by "following plugins/product-harness/skills/interview-notes/SKILL.md".

## Before you start

Transcripts and tickets hold personal data. Check with whoever answers for data protection what may leave the company, and to which provider, before an agent reads them.

## Blind spots

The script proves the words are in the file. It does not prove the file is a real interview, or that the quotes chosen represent it.
