import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-guide-templates-control-flow',
    type: 'article',
    title: 'Angular — Control flow',
    url: 'https://angular.dev/guide/templates/control-flow',
} satisfies PublicationSeed;

export default publication;
