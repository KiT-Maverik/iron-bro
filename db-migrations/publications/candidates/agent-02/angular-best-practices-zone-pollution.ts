import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "angular-best-practices-zone-pollution",
    "type": "article",
    "title": "Angular — Resolving zone pollution",
    "url": "https://angular.dev/best-practices/zone-pollution"
} satisfies PublicationSeed;
export default publication;
