# Report a Finding and supporting publication proposals

The public /report page copies a voice-friendly prompt. Existing PageHeader/Copy prompt controls route platform feedback to submit_feedback, new signals to add_signal, and additional verified source suggestions to propose_signal_publication.

## Citation targets and moderation

propose_signal_publication requires exactly one of:

- signalId: UUID of an existing published signal
- signalProposalId: UUID returned by add_signal for a currently pending signal proposal

New signal initial sources remain in add_signal.supportingPublications. A later source is queued in signal_publication_proposals, and the tool does not publish it immediately. The authenticated actor is private; public reporter-profile association requires explicit per-submission consent. Requests are idempotent and rate-limited.

## Deployment on existing databases

**Before deploying backend/MCP**, back up the DB and run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalPublicationProposals.sql` from repository root, then `npm run db:verify` in shared/db. Do not run db:init:fresh on existing databases. Fresh installations create the corresponding table via Drizzle.

## Operator moderation

Verify the citation is genuine, that it supports the specific signal, and any asserted chapter/section. With backend runtime credentials:

```sh
npx tsx scripts/reviewSignalPublicationProposal.cli.ts <citation-proposal-uuid> approved
# or
npx tsx scripts/reviewSignalPublicationProposal.cli.ts <citation-proposal-uuid> rejected
```

The operator-only CLI wraps publication resolution, relation insertion and status update in a transaction. On approval, it resolves the source in canonical publications and adds the relation to signal_publications (published target) or signal_proposal_publications (still-pending target). If the signal proposal was approved in the meantime, it attaches to approvedSignalId. Conflicting editions or rejected targets require editorial resolution. Rejection changes only queue status. No public moderation endpoint exists.

The queue retains the submitted relevance and locator privately; chapter/page citation locations are not yet exposed by catalog publication projections.
