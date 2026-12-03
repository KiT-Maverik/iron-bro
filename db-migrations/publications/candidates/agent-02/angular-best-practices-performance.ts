import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-009.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-best-practices-performance',
    type: 'article',
    title: 'Angular — Performance overview',
    url: 'https://angular.dev/best-practices/performance',
} satisfies PublicationSeed;

export default publication;
