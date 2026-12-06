import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-evaluation-artifacts-contain-unredacted-sensitive-data",
    name: "Agent Evaluation Artifacts Contain Unredacted Sensitive Data",
    summary: "Agent evaluation fixtures, CLI logs or exported results contain credentials, private prompts or retrieved tenant content and are published as repository or CI artifacts without redaction.",
    source: "ai",
    category: "SEC",
    areas: ["tests","agent-workflows"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: ["github-copilot"],
    problem: "Realistic agent evaluations may include prompt text, user data, retrieved documents, generated answers and tool traces. Persisting raw datasets or result bundles to a shared repository, public CI artifact or unsecured storage makes evaluation output an alternative exfiltration path unrelated to the app's normal access controls.",
    consequences: "Reviewers, CI log readers or artifact consumers may obtain secrets or sensitive user/tenant data. Retention and replication can outlive the original evaluation run.",
    detection: "Inspect eval input files, generated .evals results, debug logs, CI upload steps, ignore rules, retention policies and access controls. Scan representative synthetic output for tokens, sensitive document snippets and personally identifying content; verify whether redaction occurs before logging, upload and pull request attachment.",
    remediation: "Use synthetic or approved de-identified fixtures by default; redact secrets and sensitive text before persistence, restrict artifact access and retention, and exclude private result folders from commits. Add automated secret scanning and a test ensuring diagnostic output does not contain seeded canary secrets.",
    exceptions: "A private, access-controlled evaluation environment may legitimately store necessary raw data with explicit authorization, bounded retention and auditability. Only public or insufficiently restricted exposure is the signal's failure state.",
    supportingPublications: ["microsoft-skill-m365-agent-evaluator"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/SKILL.md",".github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/references/guardrails.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
