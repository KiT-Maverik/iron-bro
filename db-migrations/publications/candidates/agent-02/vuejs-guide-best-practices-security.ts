import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "vuejs-guide-best-practices-security",
    "type": "article",
    "title": "Vue — Security: Rule No.1: Never Use Non-trusted Templates",
    "url": "https://vuejs.org/guide/best-practices/security"
} satisfies PublicationSeed;
export default publication;
