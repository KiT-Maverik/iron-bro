import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "aws-agentic-ai-lens-memory-context-rag",
    "type": "article",
    "title": "Memory, context, and RAG optimization — AWS Agentic AI Lens",
    "url": "https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentperf03.html",
    "publisher": "Amazon Web Services"
} satisfies PublicationSeed;
export default publication;
