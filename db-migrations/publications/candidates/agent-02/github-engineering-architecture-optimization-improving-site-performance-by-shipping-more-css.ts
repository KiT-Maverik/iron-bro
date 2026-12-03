import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "github-engineering-architecture-optimization-improving-site-performance-by-shipping-more-css",
    "type": "article",
    "title": "Josh Black and Marie Lucca — Improving site performance by shipping more CSS",
    "url": "https://github.blog/engineering/architecture-optimization/improving-site-performance-by-shipping-more-css/"
} satisfies PublicationSeed;
export default publication;
