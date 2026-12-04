import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-005.md
 * Referenced by: signals/frontend/vue/FE-VU-009.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-best-practices-performance',
    type: 'article',
    title: 'Vue — Performance Best Practices',
    url: 'https://vuejs.org/guide/best-practices/performance',
} satisfies PublicationSeed;

export default publication;
