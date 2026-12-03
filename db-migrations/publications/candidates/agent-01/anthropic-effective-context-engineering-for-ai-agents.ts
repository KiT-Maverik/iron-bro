import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    slug: 'anthropic-effective-context-engineering-for-ai-agents',
    type: 'article',
    title: 'Effective context engineering for AI agents',
    url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
    publisher: 'Anthropic',
    year: 2025,
} satisfies PublicationSeed;
export default publication;
