import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-022.md; original ID TE-022. */
const signal = {
    slug: 'acceptance-test-oracle-conflicts-with-a-verified-business-contract',
    name: 'Acceptance Test Oracle Conflicts with a Verified Business Contract',
    summary:
        'An executable acceptance test asserts a behavior that contradicts an independently confirmed requirement, so passing it can certify the wrong product.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An executable acceptance test expects a result that contradicts an independently established current business requirement. Implementation work may then optimize for a passing test while producing the wrong customer-visible behavior. In Chapter 7, Martin illustrates ambiguous log-retention requirements (pp. 99–103) **and separately discusses acceptance tests that are mistaken and must be negotiated with their author** (pp. 107–108, including an unrealistic absolute latency requirement). The general diagnostic signal is an editorial application of those examples; it does not imply that every requirement disagreement proves the test wrong.',
    consequences:
        '- A passing acceptance suite confirms a mistaken interpretation, masking a real contract regression.\n- Agents may treat a failing implementation as correct by rewriting expected values to match its current output.\n- Stakeholders discover missing retention, boundary, authorization or lifecycle behavior only after release.',
    detection:
        'Select a consequential acceptance scenario and identify an independent authoritative source for its intended outcome: a stakeholder-approved example, current signed-off requirement, governing protocol or explicitly accepted compatibility contract. For identical preconditions, compare the expected test result with that authority and document the precise contradiction. For example, an oracle that permits overwriting all previous backups conflicts with an approved indefinite-retention contract; conversely, a test that rejects every request exceeding two seconds may misstate an agreed percentile-based latency objective. Check the applicable workload, measurement method and allowed statistical uncertainty before declaring a performance oracle wrong.\n\nConfirm with the requirement owner whether the test or the specification is outdated, underspecified or intentionally narrower. If neither source is authoritative, record **an unresolved requirement conflict** and request clarification instead of reporting a confirmed oracle defect. Distinguish CC-023 (missing effective protection), TE-021 (unrepresentative fixture) and the AI-specific second-edition CC-055 (AI-generated test and implementation share an unverified assumption); avoid duplicate findings for one contract mistake.',
    remediation:
        'Resolve the contradiction with the accountable requirement owner, write down the agreed inputs, expected outcomes and applicable tolerances, then correct the acceptance oracle. Add a representative boundary or contrasting case that distinguishes the previously incorrect behavior from the accepted one; verify that the wrong implementation fails. For statistical or performance requirements, use an explicitly justified measurement design and error tolerance rather than copying an illustrative sample size from the book. If a requirement legitimately changed, update its specification, tests and implementation together, and preserve the migration or compatibility decision.',
    exceptions:
        'A test may deliberately encode a narrower contract than a general product description, or protect the approved legacy behavior pending a migration. The signal requires a verified contradiction, not a stylistic difference, unresolved ambiguity or the fact that a test was authored by AI.',
    supportingPublications: ['the-clean-coder'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['the-clean-coder'] as const satisfies readonly SignalSetSlug[];
export default signal;
