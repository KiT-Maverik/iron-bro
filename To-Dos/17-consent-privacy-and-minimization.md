# Consent, privacy and data minimization

**Status:** Strong agreed constraint; concrete controls open
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

Iron Bro may be used to examine private repositories or sensitive engineering work. Optional feedback or integrations must not leak user code, identity or commercial information.

## Intended behavior

- Perform code analysis in the user's own agent environment; sending a report to Iron Bro must be optional and separately authorized.
- Do not upload repository source, snippets, filenames/paths, secrets, identifiable company/repository data or full CI logs by default.
- Allow minimal aggregate-ready data such as signal IDs and explicit checked/finding/decision states; any richer payload needs fresh purpose-specific consent.
- Make report previews and clear explanation of outbound fields available before any submission.
- Specify data retention, access control, deletion, abuse resistance and whether anonymous IDs can be linked, before collecting reports.

## Acceptance criteria if approved

- Declining consent causes no upload and does not prevent local review.
- A prompt or MCP tool cannot grant consent on behalf of the user merely by containing submission instructions.
- The service never calls a missing report an all-clear result and has a documented minimal-data policy.

## Open decisions and cautions

- Legal/privacy obligations, region, data lifecycle and abuse mitigation have not been researched or decided.
- Whether an anonymous reporting mode can be made genuinely unlinkable depends on implementation and operational logs.

## Related ideas

- [07-optional-feedback-in-prompts.md](./07-optional-feedback-in-prompts.md)
- [13-review-sessions-and-reviewid.md](./13-review-sessions-and-reviewid.md)
- [14-voluntary-review-report-api.md](./14-voluntary-review-report-api.md)
- [27. Engineering Intelligence and aggregate-data monetization](./27-engineering-intelligence-and-data-monetization.md)
