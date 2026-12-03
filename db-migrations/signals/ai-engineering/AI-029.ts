import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'rag-ingestion-pipeline-promotes-unverified-sources-to-trusted-retrieval-data',
    name: 'RAG Ingestion Pipeline Promotes Unverified Sources to Trusted Retrieval Data',
    summary:
        'Documents from mutable or lower-trust sources enter an authoritative RAG corpus without a code-enforced source authenticity, provenance or ingestion trust policy.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['rag', 'data-pipelines'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An ingestion connector or synchronization job indexes externally supplied documents as trusted reference material while discarding source identity, change history or authenticity checks required by the application's corpus trust policy. Writes may bypass any review/quarantine path that separates newly fetched or potentially altered content from approved knowledge. The issue is the **ingestion trust boundary in code**, not the existence of an inaccurate or malicious document.`,
    consequences: `- Attackers or faulty connectors can replace trusted reference content and influence downstream retrieval without an attributable source change.
- Security review and incident response cannot reliably distinguish approved knowledge from unverified revisions or trace affected indexed chunks back to a source version.`,
    detection: `- Inspect connector allowlists, ingestion credentials, document metadata, parser outputs, source/version lineage and rules for promotion into searchable trusted indices. Trace who can write the source and derived index, and whether a meaningful trust decision is enforced before trusted use.
- For a corpus claiming approved or high-trust sources, test a synthetic replaced document and unauthorized connector response: can it be indexed or served as trusted without an approved source/version boundary?
- Do not flag every ingestion of public web data. Confirm a claimed trust level, a materially mutable/untrusted input, and an absent effective integrity or provenance mechanism. Hashing content against an attacker-controlled hash is not independent verification.`,
    remediation: `- Record source identity, version and ingestion principal, and enforce an application-appropriate allowlist, ownership check, signed/independently controlled integrity baseline or explicit staging/approval before promoting trusted material.
- Restrict index writes to the ingestion boundary and make unexpected source revisions reviewable or quarantinable. Preserve the relationship between approved source revision and derived chunks for incident response.`,
    exceptions: `- Open-web search systems may intentionally ingest untrusted pages if the answer layer treats them as attributed, lower-trust evidence and no claim of authenticity is made.
- A trusted managed feed with authenticated source history can satisfy the gate without separate manual approval or cryptographic signatures. SE-005 concerns executing injected instructions; AI-020 covers persisted model inferences; AI-021 covers **subsequent** revocation propagation; AI-022 covers answer citations.`,
    supportingPublications: [
        'source-owasp-rag-security-cheat-sheet',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'source-owasp-rag-security-cheat-sheet',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
] as const satisfies readonly SignalSetSlug[];
export default signal;
