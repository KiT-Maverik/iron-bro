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
    "problem": "A hand-maintained OpenAPI schema, generated schema annotation or shared response type can drift from the route handler's real response branches or accepted parameters. Common contract differences include absent versus null fields, conditionally emitted fields and incorrect requiredness or response codes. A generated SDK may trust the published API contract even when the implementation violates it; TypedDict and DRF serializers are examples, not prerequisites.",
    "consequences": "Clients generated from the spec may reject valid responses, dereference missing fields, send incorrect parameters or conceal integration failures until production deployment.",
    "detection": "Find the route implementation, request validation, response serialization and every meaningful success/error branch; compare them with the exported OpenAPI operation. Check path/query/body types, required versus nullable fields, conditional branches and response codes. Exercise representative contract fixtures or sample requests (including optional parameters); when an upstream service owns a proxied payload, check its authoritative schema. Confirm actual divergence, not merely differing type declarations.",
    "remediation": "Make the schema match observed and intended behavior, reuse a canonical response type, and correct conditional key semantics with explicit optional fields. Where implementation is wrong, adjust runtime behavior instead and coordinate compatibility changes. Regenerate the spec/client, run schema validation and add contract tests covering conditional outputs.",
    "exceptions": "Intentional backward-compatible additional fields or non-public experimental endpoints with explicitly partial schema may require a staged contract; assess documented guarantees before reporting. An endpoint with validated dynamic dictionaries may not admit a useful narrow type.",
    "languages": [],
    "frameworks": [],
    "tools": [],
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
