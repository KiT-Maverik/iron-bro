import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'aws-agentic-memory-input-validation',
    type: 'article',
    title: 'AGENTSEC01-BP02: Validate and sanitize memory inputs',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec01-bp02.html',
    publisher: 'AWS Well-Architected',
} satisfies PublicationSeed;
export default publication;
