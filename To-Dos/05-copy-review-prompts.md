# Copy a review prompt for a signal, category or selection

**Status:** Discussed feature; design not approved
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

A visitor should be able to select the intended review scope and paste one self-contained prompt into ChatGPT, Claude, Codex or another coding agent, without requiring a proprietary hosted scanner.

## Intended behavior

- Provide copy actions on an individual signal, a whole category and a selection such as Top 10 CI signals.
- Include what to inspect, positive and negative conditions, legitimate exceptions and a request for evidence tied to actual code.
- Give agents instructions to report suspected findings with file/line references where available and explain why each is consequential.
- Clearly tell the agent that a match is not a command to fix and that the user decides whether a trade-off is acceptable.
- If the prompt refers to remote signal content, include version or an immutable snapshot so reruns can be interpreted.

## Acceptance criteria if authorized

- The copied text is useful standalone, identifies the chosen signals and does not silently expand the scope.
- One prompt cannot accidentally require automatic external uploads or unauthorized fixes.
- For a category selection the prompt does not ask the model to invent missing signals or claim it checked unseen records.

## Open decisions and cautions

- Purely embedded prompts versus prompts pointing at live API resources is an open UX decision.
- Prompt length and quality should be evaluated on real agents, not optimized by arbitrary token targets.

## Related ideas

- [06-prompt-composition.md](./06-prompt-composition.md)
- [07-optional-feedback-in-prompts.md](./07-optional-feedback-in-prompts.md)
- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
