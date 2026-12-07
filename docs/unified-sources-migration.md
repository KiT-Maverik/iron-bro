# Unified sources — migration plan (in progress)

This refactor targets **develop**, not master. The new canonical source is
`sources(id UUID, type book|article|repository, title, url, affiliations UUID[],
last_reviewed_commit_sha nullable)`. A source may be attached to curated sets
via `signal_sets.source_id`; signal citations use `signal_sources` and
`signal_proposal_sources`.

The SQL upgrade in `shared/db/scripts/migrateUnifiedSources.sql` is **manual,
one-off, and has not been run on any user database**. Before applying: take a
verified backup, reconcile books with matching publication URLs but different
titles, and inspect citations without URLs. The legacy `publications.url` is
nullable, so `sources.url` remains nullable to avoid destroying references.

Existing publication UUIDs and both signal/proposal citation links survive a
table rename. Books are merged by matching URLs and retain the original book UUID
when no matching publication exists; existing book Signal Sets point at the
canonical source afterward. The legacy `books` table is dropped only after a
transactional reference-verification check.

`affiliations` is a set of **signal set UUIDs**, not signal UUIDs. A database
trigger validates each referenced set; another trigger automatically adds set
membership when a source is linked to a signal or when affiliations change.
These changes are intentionally additive: removing an affiliation never
silently removes manually curated memberships. The shared scoring lock and set
score refresh are required when new memberships are inserted.

`last_reviewed_commit_sha` is a cursor for successfully completed repository
reviews, **not** a per-signal review log. Update it only after review results
have been durably persisted.

**Do not apply the SQL upgrade until the ORM schema, citations API, proposal
review path, DB Curator and the real-PostgreSQL tests have been updated and
passed together.** This commit is only the first, reviewable migration slice.
