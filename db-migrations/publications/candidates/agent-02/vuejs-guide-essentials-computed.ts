import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-002.md
 * Referenced by: signals/frontend/vue/FE-VU-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-essentials-computed',
    type: 'article',
    title: 'Vue — Computed Properties',
    url: 'https://vuejs.org/guide/essentials/computed',
} satisfies PublicationSeed;

export default publication;
