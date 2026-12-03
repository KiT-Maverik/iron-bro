import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'retrieval-relevance-threshold-has-no-valid-scoring-contract',
    name: 'Retrieval Relevance Threshold Has No Valid Scoring Contract',
    summary:
        'A RAG filter treats model relevance scores as a stable acceptance metric without checking calibration, domain behavior or model-version semantics.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['rag'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A retrieval pipeline applies a fixed numerical relevance threshold, compares scores across unrelated queries, or migrates a threshold across reranker versions while its code assumes score comparability or calibration that the chosen model does not guarantee. There is no representative evaluation, declared model-specific interpretation or safe no-match fallback. This is the selection-policy contract, not an individual poorly ranked result.`,
    consequences: `- Relevant evidence can be filtered out or irrelevant context passed to generation, causing poor grounding or unnecessary abstentions.
- A model upgrade or a new query distribution can silently change retrieval coverage while the numeric threshold stays unchanged.`,
    detection: `- Inspect reranker model/version configuration, score handling, \`top_n\`, threshold filtering and any cross-query aggregation. Identify the intended semantics: within-query rank, calibrated relevance, or a domain-specific decision threshold.
- Check the provider's documented score guarantees and any representative threshold-selection or regression dataset. Run borderline and no-answer fixtures to quantify false inclusion/exclusion for the actual queries.
- Report only a material mismatch between the scoring contract and the application's use. The mere presence of a constant threshold is not proof of a defect.`,
    remediation: `- Tie relevance thresholds and score interpretation to the actual model/version and workload, validating them on representative labeled query-document pairs.
- Prefer rank-based selection where absolute score calibration is unavailable; make no-match handling explicit and re-evaluate thresholds when switching scoring models.
- Preserve a deployment-appropriate acceptance/coverage trade-off rather than mandating one universal numeric cutoff.`,
    exceptions: `- Some rerankers (including Cohere Rerank 5) explicitly advertise calibrated scores that can support consistent cross-query thresholds; using such a threshold is not intrinsically wrong.
- A threshold established by offline evaluation or provider guarantees may already be appropriate. AI-022 concerns evidence-to-claim citation integrity, not relevance-score interpretation; AI-012 covers general behavior release controls.`,
    supportingPublications: [
        'agent05-docs-docs-reranking-best-practices-q7rk05',
        'agent05-docs-changelog-rerank-v5-1v5zr8i',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-cohere'] as const satisfies readonly SignalSetSlug[];
export default signal;
