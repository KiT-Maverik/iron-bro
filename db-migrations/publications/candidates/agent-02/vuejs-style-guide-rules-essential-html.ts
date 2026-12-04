import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-008.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-style-guide-rules-essential-html',
    type: 'article',
    title: 'Vue — Essential Style Guide: Use keyed v-for',
    url: 'https://vuejs.org/style-guide/rules-essential.html',
} satisfies PublicationSeed;

export default publication;
