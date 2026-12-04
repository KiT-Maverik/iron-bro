import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-components-props',
    type: 'article',
    title: 'Vue — Props: One-Way Data Flow',
    url: 'https://vuejs.org/guide/components/props',
} satisfies PublicationSeed;

export default publication;
