import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-002.md
 * Referenced by: signals/frontend/angular/FE-NG-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'angular-ecosystem-rxjs-interop-take-until-destroyed',
    type: 'article',
    title: 'Angular — Unsubscribing with takeUntilDestroyed',
    url: 'https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed',
} satisfies PublicationSeed;

export default publication;
