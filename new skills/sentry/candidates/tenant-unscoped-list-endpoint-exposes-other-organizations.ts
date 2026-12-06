import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "tenant-unscoped-list-endpoint-exposes-other-organizations",
    "name": "Tenant-Unscoped List Endpoint Exposes Other Organizations",
    "category": "SEC",
    "areas": [
        "api",
        "backend",
        "database"
    ],
    "summary": "A list or search endpoint returns records from organizations other than the authorized tenant because the collection query lacks effective tenant scoping.",
    "problem": "Object-level authorization may protect individual detail operations while a list, search, export or aggregate query still returns data from other tenants. Some frameworks (for example Django REST Framework) do not automatically invoke object-permission hooks for collection queries. Request-supplied organization IDs are not proof of membership; verify whether an effective centralized filter, query policy or database row-level security already enforces tenancy.",
    "consequences": "Users may enumerate another organization's sensitive metadata or records through pagination, filtering, exports or search results. Even ID-only leakage can expose business relationships and aid subsequent attacks.",
    "detection": "Map how the current authenticated identity obtains tenant membership. Trace routing, middleware, collection query construction, data access policies, serializers, search indexes, export paths and pagination/count queries; in Django, include get_queryset, managers and list overrides. With two test organizations, confirm whether a user can retrieve any foreign tenant's records or counts. Inspect centralized authorization and row-level security before claiming a gap.",
    "remediation": "Constrain collection queries to authorized tenant/resource membership on the server, validate any requested tenant switch, and apply the same boundary to counts, search and exports. Add two-organization integration tests for list, filter and paginate operations, including empty results for unauthorized tenants.",
    "exceptions": "Globally public datasets, deliberate cross-tenant administrative views and genuinely enforced database row-level security may justify broad query syntax. Do not assume absence of an inline filter means absence of authorization.",
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "source": "ai",
    "architectureStyles": [],
    "tools": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-django-access-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/django-access-review/SKILL.md",
        "skills/django-access-review/references/tenant-isolation.md",
        "skills/django-access-review/references/django-views.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
