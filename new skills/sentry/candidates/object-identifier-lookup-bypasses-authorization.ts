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
    "problem": "Authentication proves who calls an endpoint; it does not grant access to arbitrary IDs. A detail, update, delete or bulk handler may look up an ID without applying the action-specific object policy. For example, a Django REST Framework view can bypass has_object_permission by using a direct ORM lookup instead of a guarded get_object call. The problem exists only if there is no effective permission check elsewhere in the request or data access path.",
    "consequences": "An authenticated user who guesses or learns another user's identifier may read, alter or delete the other user's resources, potentially crossing organizational boundaries.",
    "detection": "Choose a real request path containing an ID in a URL, query parameter or body. Trace the lookup through guards, inherited view/middleware behavior, service methods, ORM/data-access policies and the eventual response or mutation. In Django REST Framework, verify both get_object and has_object_permission paths; other frameworks require their equivalent checks. Test allowed and disallowed users against the same resource, including related and bulk operations, and report only a demonstrable authorization gap.",
    "remediation": "Enforce action-specific authorization in the lookup or object permission layer, reject unauthorized IDs before mutation, and prevent clients from setting ownership fields without validation. Add negative authorization tests for retrieve, update, delete, related resources and bulk operations.",
    "exceptions": "Public resources, intentionally cross-organization service accounts and verified centralized object policy can make the apparent direct lookup safe. Check inherited authorization rather than searching only the local method.",
    "languages": [],
    "frameworks": [],
    "runtimes": [],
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
