---
id: FE-TQ-003
name: 'TanStack Query Background Error Replaces Usable Cached Content'
summary: 'A background refetch error replaces a useful cached view with a blocking error screen.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
tools: ['tanstack-query']
supportingPublications:
    - title: 'TkDodo — Status Checks in React Query'
      link: https://tkdodo.eu/status-checks-in-react-query
    - title: 'TkDodo — React Query Error Handling'
      link: https://tkdodo.eu/blog/react-query-error-handling
reporter: null
---

# TanStack Query Background Error Replaces Usable Cached Content

## Problem

A view renders an exclusive full-screen error state whenever a query reports error, including after a background refetch has failed while previously fetched data remains in the cache. TanStack Query may represent a failure and usable cached data simultaneously; checking an error flag before deciding whether to render data can discard a functioning UI.

## Consequences

Users lose an editable detail view or loaded list after returning to a tab or reconnecting, even though previously fetched content remains available. Unsaved context, scroll position and task continuity can be disrupted; the behavior looks like data loss rather than a transient refresh failure.

## Detection

Inspect the query states and rendering branches for isError/error versus data presence, distinguishing initial load failure from background refresh failure. Reproduce a successful load, then a failed refetch with cached data present. Confirm whether the product can safely display stale data and whether users must see freshness information. Do not silence a mandatory integrity or authorization error just to keep old data visible.

## Remediation

Render existing usable data where permitted and surface the background error non-destructively (inline warning, retry affordance, timestamp or toast). Use blocking error UI when no data exists or stale data would be unsafe. Keep loading, error and fetching indicators distinct, and test failure after success versus failure on initial load.

## Exceptions

Financial, authorization-sensitive or safety-critical views may require hiding stale content after particular failures. A business rule may demand freshness before editing or submitting. The presence of an error branch is insufficient; the problematic condition is discarding usable content contrary to intended product behavior.

## Article author affiliation

Dominik Dorfmeister (TkDodo) works at **Sentry** (verified December 2026; [author profile](https://tkdodo.eu/blog/)). This identifies the author's professional affiliation, **not evidence that this issue was observed at Sentry**.
