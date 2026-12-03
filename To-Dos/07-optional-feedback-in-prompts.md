# Optional result and new-signal invitations in review prompts

**Status:** Discussed feature; explicit consent required
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

We considered ending copied review prompts with an invitation to share anonymized results or propose missing signals, allowing Iron Bro to learn which hints are useful without obtaining private code.

## Intended behavior

- At the end of a completed local review, ask whether the user wants to submit a minimal report to Iron Bro.
- Provide a separate invitation to propose an as-yet-undocumented signal, clearly distinguishing it from a finding of an existing one.
- Explain what would be sent and offer a human-confirmed choice; no automatic POST based solely on the prompt.
- Keep the review result usable when the user declines reporting or the external API is unavailable.
- Use only actual implemented submit endpoints; until then explain that this part of the product is proposed.

## Acceptance criteria if authorized

- A pasted prompt never grants standing consent to transmit source, logs or findings.
- A refusal to report is not recorded as a negative result.
- The submission call, if authorized and available, is separate from source-code analysis.

## Open decisions and cautions

- Exact wording and UI consent flow require usability review.
- The choice between explicit user click and agent-initiated action with explicit confirmation remains open.

## Related ideas

- [14-voluntary-review-report-api.md](./14-voluntary-review-report-api.md)
- [17-privacy-and-data-minimization.md](./17-privacy-and-data-minimization.md)
- [18-community-signal-submissions.md](./18-community-signal-submissions.md)
