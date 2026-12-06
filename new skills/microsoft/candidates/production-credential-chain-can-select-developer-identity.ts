import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "production-credential-chain-can-select-developer-identity",
    name: "Production Credential Chain Can Select Developer Identity",
    summary: "Production Azure code leaves a general developer-friendly credential chain enabled, allowing local CLI or interactive credentials to be selected unexpectedly.",
    source: "ai",
    category: "SEC",
    areas: ["backend","infrastructure"],
    architectureStyles: [],
    languages: ["python","typescript","javascript","csharp"],
    frameworks: [],
    runtimes: ["python","nodejs","dotnet"],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A broad default credential chain is convenient during development but may include developer tools, cached sessions or interactive identities. When shipped to production without restricting it to managed identity, workload identity or another deliberately selected noninteractive credential, the effective principal can vary with environment state rather than the service's intended RBAC role.",
    consequences: "A deployment can authenticate as an unintended human or build account, obtain wider privileges than expected, or fail unpredictably when cached credentials vanish. Incident investigation becomes harder when the identity changes between hosts.",
    detection: "Inspect production credential constructors and configuration, environment variables such as AZURE_TOKEN_CREDENTIALS, container images, CLI login availability and role assignments. Log only safe principal identifiers in a test environment; simulate absence of the intended managed identity while a developer credential is available and check whether the app fails closed.",
    remediation: "Use a specific production credential such as ManagedIdentityCredential or WorkloadIdentityCredential, or constrain the default chain to production-safe providers with a required environment setting. Limit RBAC at resource scope, fail startup when the intended credential is unavailable and add a deployment identity assertion test.",
    exceptions: "Developer workstations, test harnesses and explicit user-facing CLI tools often intentionally use an interactive/default chain. The mere presence of DefaultAzureCredential is not a defect when production settings reliably restrict its usable providers.",
    supportingPublications: ["microsoft-skill-azure-identity-py","microsoft-skill-skill-creator"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-sdk-python/skills/azure-identity-py/SKILL.md",".github/skills/skill-creator/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
