import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/performance/FE-PF-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'web-articles-optimize-lcp',
    type: 'article',
    title: 'web.dev — Optimize Largest Contentful Paint',
    url: 'https://web.dev/articles/optimize-lcp',
} satisfies PublicationSeed;

export default publication;
