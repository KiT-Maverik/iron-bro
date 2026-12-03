import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "angular-best-practices-security",
    "type": "article",
    "title": "Angular — Security best practices",
    "url": "https://angular.dev/best-practices/security"
} satisfies PublicationSeed;
export default publication;
