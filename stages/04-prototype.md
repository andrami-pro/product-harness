# 4. Prototype and validate

**The agent** builds the prototype and prepares the usability session.

**A person decides** what the prototype is for, and watches real users with it.

**The risk:** a prototype that works proves it can be built, and gets read as proof that it should be.

## Skill: [`prototype-question`](../plugins/product-harness/skills/prototype-question/SKILL.md)

The question, its kind (feasibility, usability or logic) and the answer you expect are written before any code. The code lives on a throwaway branch; main keeps the decision.

```text
Prototype <idea> with the prototype-question skill. Ask me what I expect to see before you build.
```

## Blind spots

Nothing checks this skill. It rests on the question file being written first, and on someone watching users.
