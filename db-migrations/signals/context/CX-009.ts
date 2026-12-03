import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-009.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'missing-information-freshness-verification',
    name: 'Missing Information Freshness Verification',
    summary: 'Agents rely on stale test, build, or architecture findings after changes.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent review, CI status helper, or coding workflow relies on prior test reports, build outputs, code search indexes, or architectural conclusions for a newer revision without checking whether their original commit or inputs still match the subject of the decision. The defect is a missing evidence-to-revision provenance or invalidation boundary, not documentation age by itself.',
    consequences:
        'A change can be approved using green CI from an earlier commit, stale generated output can be treated as current, or implementation guidance may rest on architecture assumptions invalidated by later edits. Multiple agents may report mutually incompatible but individually plausible repository states.',
    detection:
        'Inspect run-status retrieval code, review prompts, artifact versions, and decision records. For each piece of evidence supporting a consequential action, compare source SHA, configuration and relevant dependency inputs with the target branch, PR head or tested merge commit; legitimate CI merge SHAs can differ from the feature SHA. Identify intervening edits that would invalidate the conclusion, or a workflow that cannot check the relation. Do not assume all older reports are stale when content-addressed inputs or unaffected dependency scopes justify reuse.',
    remediation:
        'Attach immutable revision and artifact IDs to evidence, query check statuses for the correct current ref, invalidate or rerun targeted checks after relevant changes, and make unknown freshness explicit. Add a guard against claiming passing CI from an unrelated head and retain valid caches when their dependency closure remains unchanged.',
    exceptions:
        'Stable documentation, content-addressed outputs, and independently scoped checks may remain valid across unrelated commits. Re-running a full pipeline after every conversational turn is unnecessary when a defensible freshness check is available.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
