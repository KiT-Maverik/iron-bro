import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "credential-bearing-object-serialized-into-telemetry",
    "name": "Credential-Bearing Object Serialized into Telemetry",
    "category": "SEC",
    "areas": [
        "backend",
        "frontend"
    ],
    "summary": "Logging, error reporting or tracing serializes an object that holds credentials, and at least one active serialization path exposes the raw value.",
    "problem": "Dataclass repr, attrs, Pydantic model_dump, JSON.stringify, util.inspect, __dict__, or recursive generic serializers can include passwords and tokens when an entire settings/client/request object is passed to a log, span or error context. Redacting repr alone does not necessarily redact dict/JSON, and field exclusion is serializer-specific. A dangerous field name alone is not proof of an actual leak.",
    "consequences": "Raw credentials in telemetry stores or diagnostic exports can become accessible to on-call staff, vendors or compromised accounts; if reusable, they may grant unauthorized access beyond the initial error.",
    "detection": "Trace the source of each credential field, enumerate the object's generated serialization paths and locate actual sinks including preexisting instrumentation callers. Inspect redaction and allowlisting at each sink; reproduce with sentinel test credentials and assert they never appear in emitted log/span/error payloads. Check logger levels, deployment config and serialization wrappers before reporting.",
    "remediation": "Prefer explicit allowlisted diagnostic fields and avoid passing entire credential-bearing objects to telemetry. Use type-specific exclusion or secret wrappers as defense in depth, but test repr, dict/JSON and raw-object sinks independently. Remove exposed telemetry where possible, rotate compromised credentials, and add sentinel-based regression tests.",
    "exceptions": "Proven non-secret values, sanitized DTOs or objects never reaching a persistence/telemetry sink are not findings. Masked wrappers may be safe for some paths but are not automatically safe for recursive raw-field serialization.",
    "languages": [
        "python",
        "typescript",
        "javascript"
    ],
    "tools": [
        "sentry",
        "opentelemetry"
    ],
    "source": "ai",
    "architectureStyles": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-secret-serialization",
        "getsentry-skill-security-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/secret-serialization/SKILL.md",
        "skills/secret-serialization/references/python.md",
        "skills/secret-serialization/references/javascript-typescript.md",
        "skills/security-review/SKILL.md",
        "skills/security-review/references/logging.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
