import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "openapi-schema-diverges-from-runtime-payload",
    "name": "OpenAPI Schema Diverges from Runtime Payload",
    "category": "CRS",
    "areas": [
        "api",
        "types",
        "documentation"
    ],
    "summary": "An endpoint's published OpenAPI response or parameter schema differs from what its implementation actually accepts or returns, including absent-versus-null field behavior.",
    "problem": "A manually declared TypedDict, serializer or method decorator may drift from a handler's conditional responses. Optional keys differ from always-present nullable keys, and re-declaring a shared response type can produce incompatible representations. Generated clients may trust a contract that runtime traffic violates.",
    "consequences": "Clients generated from the spec may reject valid responses, dereference missing fields, send incorrect parameters or conceal integration failures until production deployment.",
    "detection": "Find the route's actual view and all response branches, serializers, conditional query parameters, response codes and generated OpenAPI. Compare required/optional/nullability and field types against real runtime outputs or contract fixtures; confirm drift by exercising representative cases rather than reading declarations alone. Check upstream proxied service schemas where applicable.",
    "remediation": "Make the schema match observed and intended behavior, reuse a canonical response type, and correct conditional key semantics with explicit optional fields. Where implementation is wrong, adjust runtime behavior instead and coordinate compatibility changes. Regenerate the spec/client, run schema validation and add contract tests covering conditional outputs.",
    "exceptions": "Intentional backward-compatible additional fields or non-public experimental endpoints with explicitly partial schema may require a staged contract; assess documented guarantees before reporting. An endpoint with validated dynamic dictionaries may not admit a useful narrow type.",
    "languages": [
        "python"
    ],
    "frameworks": [
        "django"
    ],
    "tools": [
        "openapi",
        "drf-spectacular"
    ],
    "source": "ai",
    "architectureStyles": [],
    "runtimes": [],
    "ecosystems": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-document-api-endpoint"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/document-api-endpoint/SKILL.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
