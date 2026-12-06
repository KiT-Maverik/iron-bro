import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "object-identifier-lookup-bypasses-authorization",
    "name": "Object Identifier Lookup Bypasses Authorization",
    "category": "SEC",
    "areas": [
        "api",
        "backend"
    ],
    "summary": "A detail, update, delete or bulk operation accepts a resource ID from the request but does not enforce that the caller may perform that action on the resolved object.",
    "problem": "Authentication verifies who a user is, not whether they may access every identifier. An endpoint may call Model.objects.get(pk=...) or use a generic DRF action with IsAuthenticated yet lack object permission checks, inheritance-level enforcement or a scoped queryset. Related child resources and bulk IDs need the same scrutiny.",
    "consequences": "An authenticated user who guesses or learns another user's identifier may read, alter or delete the other user's resources, potentially crossing organizational boundaries.",
    "detection": "Select concrete endpoints where IDs enter via URL, query or JSON. Trace lookup, permission classes, get_object, has_object_permission, base classes, middleware and managers through the final response or side effect. Exercise authorized and unauthorized identities against the same ID and against bulk/related actions. Only report when no effective enforcement path is found.",
    "remediation": "Enforce action-specific authorization in the lookup or object permission layer, reject unauthorized IDs before mutation, and prevent clients from setting ownership fields without validation. Add negative authorization tests for retrieve, update, delete, related resources and bulk operations.",
    "exceptions": "Public resources, intentionally cross-organization service accounts and verified centralized object policy can make the apparent direct lookup safe. Check inherited authorization rather than searching only the local method.",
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
        "getsentry-skill-django-access-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/django-access-review/SKILL.md",
        "skills/django-access-review/references/django-views.md",
        "skills/django-access-review/references/drf-permissions.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
