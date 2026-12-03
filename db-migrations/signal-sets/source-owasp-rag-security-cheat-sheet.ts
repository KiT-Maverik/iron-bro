import type { SignalSetSeed } from '../types.js';

const signalSet = {
    slug: 'source-owasp-rag-security-cheat-sheet',
    name: 'OWASP RAG Security Cheat Sheet',
    description:
        'Signals supported by the OWASP RAG Security Cheat Sheet, for retrieval ingestion, authorization, and provenance reviews.',
} satisfies SignalSetSeed;

export default signalSet;
