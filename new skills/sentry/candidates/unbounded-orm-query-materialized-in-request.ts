import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "unbounded-orm-query-materialized-in-request",
    "name": "Unbounded ORM Query Materialized in Request",
    "category": "PRF",
    "areas": [
        "api",
        "backend",
        "database"
    ],
    "summary": "An endpoint eagerly materializes an unbounded database queryset into application memory instead of limiting or streaming the result set.",
    "problem": "Code such as list(queryset), unrestricted iteration in a response builder, or an unlimited list API can fetch all rows from a growing table. A queryset is lazy until evaluated; pagination, sliced batches and iterator-based processing have different memory behavior, so inspect the actual consumer rather than the query declaration alone.",
    "consequences": "Large datasets may exhaust worker memory, lengthen response times or stall downstream serialization, reducing service availability under traffic spikes.",
    "detection": "Trace ORM queryset creation to every evaluation site, confirm any filters/limits/pagination and estimate real table size and growth. Exercise a production-representative record count in a safe environment and compare peak memory/response size. Do not report a finite bounded queryset as unbounded solely because it uses all().",
    "remediation": "Use explicit pagination for user-facing lists, bounded batch iteration or streaming for offline jobs, and narrow projections where only a few columns are needed. Account for ordering stability and client compatibility when adding pagination. Add regression tests for limits and memory-bounded batch behavior.",
    "exceptions": "Small immutable lookup tables, truly bounded administrative data or intentionally complete offline exports with controlled streaming may be appropriate. Verify operational bounds before recommending a redesign.",
    "languages": [
        "python"
    ],
    "frameworks": [
        "django"
    ],
    "runtimes": [
        "python"
    ],
    "source": "ai",
    "architectureStyles": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-django-perf-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/django-perf-review/SKILL.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
