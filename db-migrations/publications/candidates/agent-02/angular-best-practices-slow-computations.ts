import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "angular-best-practices-slow-computations",
    "type": "article",
    "title": "Angular — Slow computations",
    "url": "https://angular.dev/best-practices/slow-computations"
} satisfies PublicationSeed;
export default publication;
