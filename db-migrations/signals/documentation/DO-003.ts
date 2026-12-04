import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/documentation/DO-003.md; no source ID or person is a trusted database identity. */
const signal = {
    slug: 'documentation-missing-documentation-implementation-traceability',
    name: 'Missing Documentation-Implementation Traceability',
    summary:
        'Important documented decisions cannot be reliably traced to implementing code, verification evidence, or current ownership.',
    source: 'ai',
    category: 'EFC',
    areas: ['documentation', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Important design, behavioral or security decisions are documented, but maintainers cannot reliably locate the implementation, verification evidence or current owner that realizes those decisions. A missing direct hyperlink is only an indicator; the underlying concern is inability to trace a consequential contract.',
    consequences:
        '- A changed implementation can contradict an approved requirement without review detecting it.\n- Agents may trust an obsolete document, or reviewers may spend substantial time reconstructing how a decision is enforced.',
    detection:
        '- Select an applicable and consequential statement from a current design, API contract or threat model, then trace it through repository search, ownership metadata and links to implementation and tests.\n- Verify whether an existing index, requirement ID or generated mapping provides adequate traceability even without a PR backlink.\n- Report when maintainers cannot establish a practical path from the requirement to its implementation or validation. If a specific required security mitigation is absent, use CA-029 for that verified defect rather than duplicating a traceability-only finding.\n\nFor database design, connect relationship cardinalities, constraints, triggers, routines and operational assumptions to authoritative schema definitions or tests. Confirm that a meaningful invariant cannot be located or verified; diagrams are optional when equivalent evidence exists.\n\n**Distributed-decision traceability check (Ousterhout, Chapter 13.7):** identify a design invariant that must remain coordinated across concrete implementation sites, such as each status-code interpretation or the safeguards that stop a recovered server serving stale data. Starting from the canonical design documentation, verify that the current enforcing components and boundary checks can be found and that essential changes can be validated across them. Where possible, use contracts, shared generation or automated checks instead of an ever-growing manual checklist. Differentiate this signal from DO-002: here the principal defect is inability to connect a _documented requirement to its implementation and verification_, not inability to find the documentation while editing a specific consumer.\n\n**Implementation versus architectural intent (Brown et al., Chapters 6–7):** Select the consequential architecture questions identified for the project (integration, persistence, security, deployment, supported interfaces) and verify that current implementation and tests can be related to their intended contract, even when the design is lightweight or implicit. When a published guideline is treated as mandatory by downstream implementers, inspect which parts are actual requirements versus examples or choices; check if this ambiguity produced a mismatched implementation. A missing formal blueprint or presentation is not itself a finding; the evidence must show an inaccessible or contradictory _decision-to-implementation_ path.',
    remediation:
        '- Add stable requirement/decision identifiers and lightweight references to the implementing modules, contract checks or tests where that meaningfully reduces ambiguity.\n- Update or retire stale documents as part of behavior changes; prefer searchable conventions or generated indexes over fragile manually duplicated inventories.\n- Verify a reviewer can follow both directions for representative critical requirements, without obligating every conceptual statement to map to one source line.\n\nFor consequential database rules, identify the authoritative DDL/migration, constraint, trigger, routine, contract test or generated schema reference that implements each documented claim. Link to durable identifiers or generated documentation where feasible, and verify the documentation against an actual schema build or change review. Document invariant ownership and exceptions, not only table names; do not demand a hand-maintained ER diagram if an equivalent maintained contract is available.',
    exceptions:
        '- Conceptual architectural explanations, rationale and broad design principles may not map to individual code locations.\n- Existing naming conventions or generated trace indexes can provide sufficient linkage without inline hyperlinks everywhere.',
    supportingPublications: [
        'software-engineering-at-google',
        'sql-antipatterns',
        'dropbox-design-to-code-security-gap',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [
    'software-engineering-at-google',
    'sql-antipatterns',
    'company-dropbox',
    'a-philosophy-of-software-design',
    'antipatterns-1998',
];
export default signal;
