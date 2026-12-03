import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-005.md
 * Referenced by: signals/frontend/angular/FE-NG-008.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-best-practices-security',
    type: 'article',
    title: 'Angular — Security: Direct use of the DOM APIs and explicit sanitization calls',
    url: 'https://angular.dev/best-practices/security',
} satisfies PublicationSeed;

export default publication;
