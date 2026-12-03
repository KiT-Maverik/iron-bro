import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "angular-best-practices-performance",
    "type": "article",
    "title": "Angular — Performance overview",
    "url": "https://angular.dev/best-practices/performance"
} satisfies PublicationSeed;
export default publication;
