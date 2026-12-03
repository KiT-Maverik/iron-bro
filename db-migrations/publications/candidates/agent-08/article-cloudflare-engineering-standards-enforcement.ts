import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-cloudflare-engineering-standards-enforcement',
    type: 'article',
    title: 'How Cloudflare enforces engineering standards using AI',
    url: 'https://blog.cloudflare.com/engineering-standards-enforcement/',
} satisfies PublicationSeed;

export default publication;
