import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-002.md
 * Referenced by: signals/frontend/vue/FE-VU-004.md
 * Referenced by: signals/frontend/vue/FE-VU-006.md
 * Referenced by: signals/frontend/vue/FE-VU-007.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-essentials-watchers',
    type: 'article',
    title: 'Vue — Watchers: Side Effect Cleanup',
    url: 'https://vuejs.org/guide/essentials/watchers',
} satisfies PublicationSeed;

export default publication;
