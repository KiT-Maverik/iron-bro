import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/ssr/FE-SSR-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-guide-hydration',
    type: 'article',
    title: 'Angular — Hydration',
    url: 'https://angular.dev/guide/hydration',
} satisfies PublicationSeed;

export default publication;
