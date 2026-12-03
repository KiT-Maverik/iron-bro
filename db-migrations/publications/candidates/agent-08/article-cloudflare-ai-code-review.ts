import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-cloudflare-ai-code-review',
    type: 'article',
    title: 'Orchestrating AI Code Review at scale',
    url: 'https://blog.cloudflare.com/ai-code-review/',
} satisfies PublicationSeed;

export default publication;
