import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'rag-index-lifecycle-omits-source-revocation-propagation',
    name: 'RAG Index Lifecycle Omits Source Revocation Propagation',
    summary:
        'The ingestion and retrieval architecture has no reliable way to propagate source deletion or access changes to derived chunks, caches and citations.',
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
    problem: `A RAG ingestion pipeline creates embeddings, chunks, snapshots or cached citations without retaining sufficient source identity/version linkage or invalidation/authorization checks to apply later source changes. The code lacks a reconciliation process for deletion, update or permission revocation. A stale search result is an **effect**, not the engineering mechanism to report.`,
    consequences: `- Revoked or deleted information can leak via search results, citations or generated responses even after the source appears removed.
- Stale derived copies lead to inconsistent answers and make incident remediation incomplete.`,
    detection: `- Follow a document ID, version, ownership scope and deletion/revocation event through chunking, embedding, index updates, caches, summaries and citation resolution. Identify whether each derived artifact has an authoritative lineage or is reauthorized at read time.
- Inspect tombstone propagation, background reindex/reconciliation, invalidation retries and the documented consistency window. Synthetic revoke/delete fixtures can confirm a specific uncovered code path.
- Do not flag mere retention of indexed bytes when unauthorized access is reliably blocked or when a permissible archival/consistency policy exists.

**OWASP-specific code check:** Check whether source deletion, revocation or expiration can be propagated to vector chunks, embeddings, cache keys and derived response stores. Source-ACL checks can protect reads even when physical cleanup is eventually consistent; do not report prohibited retention unless the application's policy is actually violated.`,
    remediation: `- Maintain source-to-artifact lineage and version identifiers or enforce current source ACL checks at retrieval; propagate revocations and deletions through derived stores with retryable reconciliation.
- Keep invalidation and retention guarantees explicit; validate read paths and citations after permission changes.`,
    exceptions: `- Regulated retention, immutable archives and bounded eventual consistency can be legitimate if disclosure policies remain enforced.
- SE-014 covers a direct missing object authorization check; this signal covers lifecycle inconsistency across _derived_ artifacts after the original permission or content changes.`,
    supportingPublications: [
        'agent05-docs-security-reference-architecture-generative-ai-data-and-retrieval-html-1nydczx',
        'agent05-learn-concepts-retrieval-augmented-generation-3bni5f',
        'source-owasp-rag-security-cheat-sheet',
        'source-owasp-aisvs-1-0',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-microsoft',
    'source-owasp-rag-security-cheat-sheet',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
