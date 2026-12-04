import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-009.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-best-practices-zone-pollution',
    type: 'article',
    title: 'Angular — Resolving zone pollution',
    url: 'https://angular.dev/best-practices/zone-pollution',
} satisfies PublicationSeed;

export default publication;
