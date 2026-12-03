import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "angular-best-practices-security",
    "type": "article",
    "title": "Angular — Security: Direct use of the DOM APIs and explicit sanitization calls",
    "url": "https://angular.dev/best-practices/security"
} satisfies PublicationSeed;
export default publication;
