import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    slug: 'cloudflare-engineering-standards-enforcement',
    type: 'article',
    title: 'How Cloudflare enforces engineering standards using AI',
    url: 'https://blog.cloudflare.com/engineering-standards-enforcement/',
    publisher: 'Cloudflare',
    year: 2026,
    authors: ['Timo Reimann'],
} satisfies PublicationSeed;
export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-019.md
 */
