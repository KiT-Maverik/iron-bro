import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "partial-api-schema-migration-drops-existing-http-methods",
    "name": "Partial API Schema Migration Drops Existing HTTP Methods",
    "category": "CRS",
    "areas": [
        "api",
        "documentation"
    ],
    "summary": "Migrating only one HTTP method of an API path to generated documentation causes other methods to disappear from the exported OpenAPI specification.",
    "problem": "In the Sentry-described drf-spectacular plus legacy api-docs setup, APPEND_PATHS does not merge old and generated path operations method-by-method. When one method on a path is moved to @extend_schema without migrating its siblings and removing obsolete path references, generated documentation may omit still-supported methods. This is configuration-dependent, not a general OpenAPI property.",
    "consequences": "Generated SDKs, MCP clients and API explorers may lose operations that still work at runtime, breaking client updates or hiding documented capabilities.",
    "detection": "Inspect the API spec assembly configuration, legacy api-docs/paths entry and associated $ref, and @extend_schema annotations for every GET/POST/PUT/PATCH/DELETE handler at the same path. Generate the combined OpenAPI before and after the change; compare operation sets against actual routes. Verify the merge behavior of the toolchain version before treating a partial migration as defective.",
    "remediation": "Migrate all methods on the path together, remove the obsolete legacy path file and reference in one scoped change, and regenerate/validate the exported spec. Test that every intended HTTP method remains present and generated clients retain the operations.",
    "exceptions": "Toolchains that correctly merge path methods or paths with only one supported method do not exhibit this failure. Removing an intentionally deprecated method may be correct when documented and coordinated.",
    "languages": [
        "python"
    ],
    "frameworks": [
        "django"
    ],
    "tools": [
        "drf-spectacular"
    ],
    "source": "ai",
    "architectureStyles": [],
    "runtimes": [
        "python"
    ],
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
