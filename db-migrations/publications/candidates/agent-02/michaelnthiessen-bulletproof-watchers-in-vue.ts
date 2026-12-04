import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'michaelnthiessen-bulletproof-watchers-in-vue',
    type: 'article',
    title: 'Michael Thiessen — Bulletproof Watchers in Vue',
    url: 'https://michaelnthiessen.com/bulletproof-watchers-in-vue/',
} satisfies PublicationSeed;

export default publication;
