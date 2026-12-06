import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "static-byok-access-token-expires-without-session-renewal",
    name: "Static BYOK Access Token Expires Without Session Renewal",
    summary: "A long-running Copilot SDK BYOK integration supplies a short-lived bearer token once and has no mechanism to refresh it for later sessions.",
    source: "ai",
    category: "RLB",
    areas: ["model-integration","backend"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: ["nodejs","python","dotnet"],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "When using Azure-managed identity with BYOK, a caller may pass the current bearer token as a literal provider credential. The referenced SDK notes that these tokens expire and are not automatically refreshed. A service that caches this token across session creation or resumes can continue functioning in tests but fail after the token lifetime ends.",
    consequences: "New model requests or session resumes begin failing authentication after expiry, interrupting background tasks and interactive workflows. Naive retry loops can compound outages without acquiring a valid token.",
    detection: "Inspect BYOK provider configuration, credential creation, session creation/resume and refresh/retry handling. Identify whether the code passes a static bearer string and how expiry is tracked. Test with a deliberately short-lived token or a credential provider stub that expires, then attempt a new session after expiry.",
    remediation: "Acquire a fresh access token from managed identity or a token provider before creating or resuming sessions; centralize refresh, account for expiry skew, and avoid logging credentials. Add an expiration-path integration test and ensure 401 recovery only retries after renewing the credential.",
    exceptions: "Fixed API keys that have no time-based expiration are not affected by this exact failure. A short-lived one-off script that completes within the token lifetime may safely use a single fetched token.",
    supportingPublications: ["microsoft-skill-copilot-sdk"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/copilot-sdk/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
