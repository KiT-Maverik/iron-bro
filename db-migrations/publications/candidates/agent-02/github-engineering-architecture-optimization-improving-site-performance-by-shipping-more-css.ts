import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/css/FE-CSS-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'github-engineering-architecture-optimization-improving-site-performance-by-shipping-more-css',
    type: 'article',
    title: 'Josh Black and Marie Lucca — Improving site performance by shipping more CSS',
    url: 'https://github.blog/engineering/architecture-optimization/improving-site-performance-by-shipping-more-css/',
} satisfies PublicationSeed;

export default publication;
