import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "angular-guide-hydration",
    "type": "article",
    "title": "Angular — Hydration",
    "url": "https://angular.dev/guide/hydration"
} satisfies PublicationSeed;
export default publication;
