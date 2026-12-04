import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/performance/FE-PF-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'web-articles-avoid-large-complex-layouts-and-layout-thrashing',
    type: 'article',
    title: 'web.dev — Avoid Large, Complex Layouts and Layout Thrashing',
    url: 'https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing',
} satisfies PublicationSeed;

export default publication;
