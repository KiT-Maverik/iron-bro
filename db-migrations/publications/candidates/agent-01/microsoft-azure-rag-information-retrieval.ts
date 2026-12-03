import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "microsoft-azure-rag-information-retrieval",
    "type": "article",
    "title": "Develop a RAG solution on Azure — Information-retrieval phase",
    "url": "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval",
    "publisher": "Microsoft Learn"
} satisfies PublicationSeed;
export default publication;
