import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "orm-relations-loaded-once-per-result-row",
    "name": "ORM Relations Loaded Once per Result Row",
    "category": "PRF",
    "areas": [
        "backend",
        "database",
        "api"
    ],
    "summary": "A collection view or serializer lazily loads related ORM data separately for each returned object, so database queries grow with result count.",
    "problem": "A Django template, serializer method, model property or nested loop accesses unfetched relations or performs count/get queries for each item. The same queryset may look efficient in the view but generate N additional queries during serialization. This matters at realistic page sizes; small fixed loops with cached relations may not justify optimization.",
    "consequences": "As result volume increases, extra network round trips raise response latency, database load and risk of query timeouts under concurrent traffic.",
    "detection": "Trace view/queryset through serializer, template and model properties; inspect select_related, prefetch_related, annotations and queryset caching. Measure query count for one item versus a realistic multi-item page using Django query capture or a test database. Confirm the count scales with items and identify the exact relation causing it.",
    "remediation": "Use select_related for suitable joins, prefetch_related for collections, annotations for aggregates or batched lookups appropriate to the access pattern. Keep the transformation local to the affected query and add a query-count/performance regression test with representative page sizes.",
    "exceptions": "A fixed number of queries independent of result count, preloaded data, a tiny bounded administrative batch or a small infrequent loop may not be a meaningful N+1 defect.",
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
