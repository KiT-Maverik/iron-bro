import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-best-practices-slow-computations',
    type: 'article',
    title: 'Angular — Slow computations',
    url: 'https://angular.dev/best-practices/slow-computations',
} satisfies PublicationSeed;

export default publication;
