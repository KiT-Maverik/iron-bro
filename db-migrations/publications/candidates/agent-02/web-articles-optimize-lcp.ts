import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "web-articles-optimize-lcp",
    "type": "article",
    "title": "web.dev — Optimize Largest Contentful Paint",
    "url": "https://web.dev/articles/optimize-lcp"
} satisfies PublicationSeed;
export default publication;
