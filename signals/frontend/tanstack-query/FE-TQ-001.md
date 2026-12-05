---
id: FE-TQ-001
name: 'TanStack Query Cache Key Omits or Misidentifies Request Inputs'
summary: 'A TanStack Query key does not identify all request-shaping inputs or uses inconsistent ID representations, creating incorrect cache reads or invalidations.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['agnostic']
tools: ['tanstack-query']
supportingPublications:
    - title: 'TanStack Query — Query Keys'
      link: https://tanstack.com/query/latest/docs/framework/react/guides/query-keys
    - title: 'TkDodo — React Query FAQs'
      link: https://tkdodo.eu/blog/react-query-fa-qs
reporter: null
---

# TanStack Query Cache Key Omits or Misidentifies Request Inputs

## Problem

A query function reads an identifier, filter, pagination cursor, tenant or other input that determines the fetched result, but the query key does not contain its distinguishing value. A related error uses semantically identical request IDs with different key representations (for example number 1 versus string '1'), so invalidation or setQueryData targets a different cache entry. Query keys identify data, not only re-render triggers.

## Consequences

Different remote resources can share one cache identity, producing wrong or stale records, surprising navigation behavior and accidental reuse across users or scopes. Conversely, inconsistent key types create duplicate caches and make mutation updates/invalidation silently miss the intended query.

## Detection

For each representative query, trace the queryFn inputs, URL/search parameters, authentication or tenant boundaries, and the complete queryKey. Reproduce a change of one data-determining input and inspect query entries via TanStack Query Devtools. Separately inspect setQueryData, invalidateQueries and their key factories for consistent types. Confirm observable cache collisions or targeted updates failing, not merely an unusual key naming convention. Distinguish authorization isolation from caching; a cache key is not a security boundary.

## Remediation

Encode every input that changes the remote result in a stable serializable key shape and use consistent type normalization or query-key factories across reads, writes and invalidation. Consider separating query scopes when users or tenants change and clearing sensitive caches at auth boundaries. Test switching records and filters, back navigation, cache updates and invalidation. Avoid random keys that sacrifice caching.

## Exceptions

Inputs that do not affect the fetched result need not be in the key. Different parameters may intentionally share one canonical result. Dynamic values handled entirely by a higher-level cache adapter may already be encoded; inspect that adapter rather than judging the local call alone.

## Article author affiliation

Dominik Dorfmeister (TkDodo) works at **Sentry** (verified December 2026; [author profile](https://tkdodo.eu/blog/)). This identifies the author's professional affiliation, **not evidence that this issue was observed at Sentry**.
