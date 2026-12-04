import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    slug: 'google-cloud-production-ready-ai-agents-guide',
    type: 'article',
    title: "A developer's guide to production-ready AI agents",
    url: 'https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents',
    publisher: 'Google Cloud',
    year: 2026,
    authors: ['Kanchana Patlolla', 'Anant Nawalgaria'],
} satisfies PublicationSeed;
export default publication;
