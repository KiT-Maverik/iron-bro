import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-008.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-essentials-list',
    type: 'article',
    title: 'Vue — List Rendering: Maintaining State with key',
    url: 'https://vuejs.org/guide/essentials/list',
} satisfies PublicationSeed;

export default publication;
