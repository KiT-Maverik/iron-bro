import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-002.md
 * Referenced by: signals/frontend/angular/FE-NG-001.md
 * Referenced by: signals/frontend/angular/FE-NG-007.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-guide-signals-effect',
    type: 'article',
    title: 'Angular — Side effects for non-reactive APIs',
    url: 'https://angular.dev/guide/signals/effect',
} satisfies PublicationSeed;

export default publication;
