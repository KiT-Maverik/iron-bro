import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "cloudflare-engineering-standards-enforcement",
    "type": "article",
    "title": "How Cloudflare enforces engineering standards using AI",
    "url": "https://blog.cloudflare.com/engineering-standards-enforcement/",
    "publisher": "Cloudflare"
} satisfies PublicationSeed;
export default publication;
