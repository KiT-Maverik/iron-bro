# Neutral independent-review prompts and resistance to anchoring

**Status:** Observed engineering problem; future-site application proposed
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

The user described an agent posting an 85% subjective score in GitHub; a second agent then saw it before reviewing and anchored on the previous rating. A prompt library must not unintentionally reproduce this failure mode.

## Intended behavior

- For an explicitly independent review prompt, request a first-pass assessment grounded in source changes, requirements and observed checks.
- Do not include prior subjective ratings, previous reviewers' approval opinions, or unsupported severity claims as initial context.
- Provide a separate comparison mode for reconciling already completed reviews after the independent pass.
- Treat GitHub issue/PR factual status checklists as useful context; they should not force a subjective conclusion.
- Refer to SK-015 as the underlying signal, while keeping prompt composition a distinct future product feature.

## Acceptance criteria if approved

- An independent-review prompt does not pre-fill an 85% or similar score from a prior agent.
- Agents can report divergent judgments with underlying evidence rather than echoing earlier confidence.
- A targeted recheck of known issues is labeled as such, not misrepresented as a blind independent review.

## Open decisions and cautions

- The site cannot guarantee true blindness if the agent can independently read prior GitHub comments.
- No numeric scoring scheme is needed merely to implement this instruction.

## Related ideas

- [05-copy-review-prompts.md](./05-copy-review-prompts.md)
- [06-prompt-composition.md](./06-prompt-composition.md)
- [22-user-owned-remediation-decisions.md](./22-user-owned-remediation-decisions.md)
