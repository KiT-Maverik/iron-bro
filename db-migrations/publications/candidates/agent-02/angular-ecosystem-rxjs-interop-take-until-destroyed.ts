import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "angular-ecosystem-rxjs-interop-take-until-destroyed",
    "type": "article",
    "title": "Angular — Unsubscribing with takeUntilDestroyed",
    "url": "https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed"
} satisfies PublicationSeed;
export default publication;
