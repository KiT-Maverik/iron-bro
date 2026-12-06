import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-health-verdict-ignores-telemetry-coverage-gaps",
    name: "Agent Health Verdict Ignores Telemetry Coverage Gaps",
    summary: "A health report asserts that an application or agent is healthy while telemetry is stale, missing, sampled too sparsely or excludes important dependencies.",
    source: "ai",
    category: "OBS",
    areas: ["model-integration","infrastructure"],
    architectureStyles: ["microservices"],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Application and agent health is inferred from observed requests, model spans, tool calls, alerts and dependency failures. A dashboard or automated assessor can mistake no recent errors for healthy operation when ingestion is delayed, correlation is missing or the query omits an important surface. The error is an unqualified health conclusion, not merely incomplete monitoring.",
    consequences: "Operators can miss outages or slow tool failures, declare a remediation successful without observing affected traffic, and defer investigation based on a false all-clear. Sampling and partial scopes can conceal high-impact failures even with apparently normal aggregates.",
    detection: "Inspect the report or health-check implementation and evidence provenance: exact UTC window, retrieval time, freshness, sample counts, sampling fraction, included agent versions and correlated tool/dependency traces. Test empty and delayed telemetry and an absent key dependency. Check that the system reports unknown/partial coverage rather than healthy.",
    remediation: "Track coverage and freshness alongside health metrics, include scope and time windows in verdicts, and separate observed success from unobserved components. Validate correlation IDs and sampling before aggregation; return an explicit inconclusive state for coverage gaps and add tests for stale, absent and partial evidence.",
    exceptions: "A deliberately narrow availability check may validly report that its own probe passed if the output clearly limits the claim to that probe. A mature SLO report need not include every dependency if its scope and detection coverage are explicitly stated.",
    supportingPublications: ["microsoft-skill-observability-health"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-observability/skills/assess-observability-health/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
