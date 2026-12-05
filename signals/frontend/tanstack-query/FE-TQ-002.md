---
id: FE-TQ-002
name: 'TanStack Query Placeholder Persisted as Authoritative Initial Data'
summary: 'Partial or placeholder data is persisted through initialData and treated as authoritative query cache content.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
tools: ['tanstack-query']
supportingPublications:
    - title: 'TanStack Query — Initial Query Data'
      link: https://tanstack.com/query/latest/docs/framework/react/guides/initial-query-data
    - title: 'TanStack Query — Placeholder Query Data'
      link: https://tanstack.com/query/latest/docs/framework/react/guides/placeholder-query-data
    - title: 'TkDodo — Placeholder and Initial Data in React Query'
      link: https://tkdodo.eu/blog/placeholder-and-initial-data-in-react-query
reporter: null
---

# TanStack Query Placeholder Persisted as Authoritative Initial Data

## Problem

A query supplies skeleton, preview, partial or guessed content through initialData even though it is not an authoritative representation of the requested resource. Unlike placeholderData, initialData persists to the shared query cache and participates in cache freshness semantics. With a configured staleTime this can delay fetching the actual resource.

## Consequences

Components outside the initial view may consume incomplete placeholder values as real cached data. The UI can treat missing fields as authoritative or display old preview content while a query appears fresh. Bugs differ by navigation order, cache warmth and staleTime.

## Detection

Follow the provenance and completeness of values passed to initialData and identify whether they are safe to treat as actual cached query data. Inspect staleTime/initialDataUpdatedAt and whether a true fetch occurs after mounting, including when other components subscribe. Verify a wrong or delayed result; initialData is not defective when it contains a legitimate prefetched or server-hydrated snapshot.

## Remediation

Use placeholderData for non-authoritative preview-only data; keep true preloaded records in initialData or seed the cache explicitly with correct freshness metadata. When hydrating an older but complete snapshot, set initialDataUpdatedAt as appropriate and choose an intentional staleTime. Test warm/cold cache transitions and ensure no part of the app assumes the placeholder is a complete record.

## Exceptions

Complete server-fetched or previously cached data may intentionally initialize a query. Placeholder data can also be useful but is not always the correct choice when genuinely authoritative state is available. Check the configured TanStack Query version and adapter behavior.

## Article author affiliation

Dominik Dorfmeister (TkDodo) works at **Sentry** (verified December 2026; [author profile](https://tkdodo.eu/blog/)). This identifies the author's professional affiliation, **not evidence that this issue was observed at Sentry**.
