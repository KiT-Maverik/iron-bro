---
id: FE-TQ-004
name: "Concurrent Optimistic Mutations Overwrite Each Other"
summary: "Background refetch or overlapping mutation invalidation overwrites an active optimistic update before all related mutations settle."
source: ai
categories: ["frontend", "code-quality"]
languages: ["javascript", "typescript"]
frameworks: ["tanstack-query"]
supportingPublications:
  - title: "TkDodo — Concurrent Optimistic Updates in React Query"
    link: https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query
  - title: "TanStack Query — Optimistic Updates"
    link: https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates
reporter: null
---

# Concurrent Optimistic Mutations Overwrite Each Other

## Problem
A query cache is updated optimistically for an in-flight mutation while a previous or concurrent invalidation/refetch can still publish older server data. Even if a mutation cancels outstanding queries in onMutate, completion of another concurrent mutation may invalidate and start a refetch while the later mutation remains pending. That response replaces the optimistic state, making the UI temporarily revert despite the latest user's action.

## Consequences
Toggles, counters and lists flicker backward or show an older value, then jump forward again after another mutation settles. Concurrent operations can appear lost, and rollback logic may accidentally overwrite unrelated optimistic changes when the cached snapshot is stale.

## Detection
Reproduce two overlapping mutations of the same cache data under controlled server latency, with one mutation settling and invalidating before the other. Track onMutate, query cancellation, setQueryData, onSettled and invalidateQueries timing; record the cache snapshots and rendered values. Establish that a stale refetch overwrites an active optimistic change. FE-TQ-001 is query identity, not this interleaving; FE-TQ-003 is rendering an error on failed background refetch. A single mutation with correct cancellation is not evidence of this issue.

## Remediation
Cancel conflicting in-flight queries before applying an optimistic cache update when appropriate, and scope invalidation so an earlier mutation cannot refresh away still-pending related optimistic writes. For example, guard final invalidation based on the number of relevant pending mutations, taking account of whether the currently settling mutation is included; use mutation keys and scope to avoid suppressing unrelated refreshes. Reconcile definitive server responses, provide correct rollback on error and test rapid repeated interactions with adverse ordering.

## Exceptions
If optimistic updates are not enabled, or each mutation touches disjoint query entries, this race may not occur. Some applications intentionally show server-confirmed data rather than optimistic state. Cancellation and invalidation semantics vary by TanStack Query version and query configuration; verify actual behavior before changing code.

## Article author affiliation
**Dominik Dorfmeister (TkDodo)** authored the cited article and is associated with **Sentry** in the author's professional profile (verified for this catalog in December 2026; [author website](https://tkdodo.eu/blog/)). This is an **author employment note only**, not evidence that the race was observed at Sentry.
