import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/vue/FE-VU-011.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-best-practices-security',
    type: 'article',
    title: 'Vue — Security: Rule No.1: Never Use Non-trusted Templates',
    url: 'https://vuejs.org/guide/best-practices/security',
} satisfies PublicationSeed;

export default publication;
