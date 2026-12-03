import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'rag-answer-pipeline-lacks-an-evidence-to-claim-contract',
    name: 'RAG Answer Pipeline Lacks an Evidence-to-Claim Contract',
    summary:
        'An application promises source-grounded answers but does not preserve citation provenance or handle insufficient evidence at generation time.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['rag', 'model-integration'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A RAG pipeline exposes source-backed answers yet drops chunk IDs, document versions or passage identifiers before generation, attaches document-level citations mechanically, or offers no defined insufficient-evidence path when the retrieved material does not answer the query. A fabricated citation in one response is merely a **symptom**; the review signal is the missing provenance and groundedness contract in the retrieval-to-answer design.`,
    consequences: `- Users and downstream tools receive unjustified confidence in answers or decisions.
- The retrieval component can appear healthy while evidence selection, attribution or generation is wrong.`,
    detection: `- Inspect retrieval DTOs, provenance fields, answer templates, citation assembly and the fallback/abstention branch. Can a reported claim be traced to the exact passage and source version supplied to the generator?
- Determine whether the product truly promises source-grounded factual answers and whether it has proportionate checks (deterministic mappings, quality evals, claim/passage checks or review) for consequential claims.
- Use conflicting, irrelevant and no-answer fixtures to confirm the risk; do **not** flag all RAG systems because generative models can hallucinate. A single bad answer without a code-level cause should be handled as a bug, not an Iron Bro signal.

- Reranking or context-focused span extraction can alter which portions of a source reach the generator. Trace source identifiers and selected passage offsets through the ranking and citation stages; verify that displayed claims reference passages actually available to the model.

**OWASP-specific code check:** AISVS C7.4.2–7.4.3 emphasizes deriving attribution from retrieval metadata rather than allowing the model to invent source IDs, and retaining links from claims to actual retrieved chunks. Verify source passage/version integrity before demanding custom cryptographic signatures for every low-risk response.`,
    remediation: `- Preserve source/passage/version provenance across search, prompt construction and citation rendering. Ensure citations resolve to the evidence actually available for the answer.
- Define how insufficient or contradictory evidence is represented, and implement task-appropriate groundedness tests or review. Select quality thresholds based on the application's claims and stakes rather than requiring a universal model-based verifier.`,
    exceptions: `- A discovery assistant may intentionally produce uncited brainstorming or unverified suggestions when clearly labeled and not falsely attributed to a source.
- Provider-managed grounded responses or a separate evidence layer can satisfy the contract even without custom citation code. AI-006 concerns evaluation of actions and outcomes, not source-to-claim integrity.`,
    supportingPublications: [
        'agent05-learn-concepts-retrieval-augmented-generation-3bni5f',
        'agent05-learn-rag-rag-information-retrieval-1anoajo',
        'agent05-docs-agentic-ai-lens-agentrel05-bp03-html-1nqj8k7',
        'agent05-docs-docs-reranking-best-practices-q7rk05',
        'source-owasp-rag-security-cheat-sheet',
        'source-owasp-aisvs-1-0',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'company-amazon-aws',
    'company-cohere',
    'source-owasp-rag-security-cheat-sheet',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
