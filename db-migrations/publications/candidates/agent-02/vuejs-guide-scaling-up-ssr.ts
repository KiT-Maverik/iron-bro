import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/ssr/FE-SSR-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'vuejs-guide-scaling-up-ssr',
    type: 'article',
    title: 'Vue — Server-Side Rendering: Hydration Mismatch',
    url: 'https://vuejs.org/guide/scaling-up/ssr',
} satisfies PublicationSeed;

export default publication;
