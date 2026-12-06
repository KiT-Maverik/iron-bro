import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "security-significant-events-absent-from-audit-trail",
    "name": "Security-Significant Events Absent from Audit Trail",
    "category": "OBS",
    "areas": [
        "backend",
        "api"
    ],
    "summary": "Security-sensitive changes such as privileged role updates or denied protected operations leave no reliable, correlatable audit record despite an explicit incident-response or compliance requirement.",
    "problem": "Ordinary request logging is not equivalent to a security audit trail. An application may perform access-grant changes, credential resets or data exports without structured records of actor, target, outcome and time. Conversely, indiscriminate audit logging can itself leak secrets or personal data; the required events depend on the system's actual threat model.",
    "consequences": "Following a compromise or misuse, responders may be unable to determine who changed privileges, which resources were affected or whether unauthorized operations were attempted. This delays containment and incident reconstruction.",
    "detection": "Establish required event coverage from policy, threat model and implemented audit mechanisms. Trace selected successful and denied operations through service calls, event emission, queue/transport and storage. Simulate a safe test operation and confirm event delivery, actor/resource IDs, timestamps, outcome and access controls without logging credentials. Exclude events already captured by a verified central interceptor.",
    "remediation": "Emit structured, appropriately minimized security events at authoritative operation boundaries; include stable correlation fields and successes/failures where required. Protect log integrity, transport, retention and reader access, and alert on designated high-risk events. Add integration tests proving authorized and denied paths create the intended audit record without sensitive payloads.",
    "exceptions": "Products with no such audited actions or explicitly accepted alternative authoritative audit sources may not need additional application logs. Do not invent regulatory requirements or log all user activity without necessity.",
    "languages": [],
    "tools": [
        "sentry"
    ],
    "source": "ai",
    "architectureStyles": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-security-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/security-review/SKILL.md",
        "skills/security-review/references/logging.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
