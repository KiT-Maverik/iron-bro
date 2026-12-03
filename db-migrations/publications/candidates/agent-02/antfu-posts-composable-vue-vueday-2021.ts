import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-010.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'antfu-posts-composable-vue-vueday-2021',
    type: 'article',
    title: 'Anthony Fu — Composable Vue (VueDay 2021)',
    url: 'https://antfu.me/posts/composable-vue-vueday-2021',
} satisfies PublicationSeed;

export default publication;
