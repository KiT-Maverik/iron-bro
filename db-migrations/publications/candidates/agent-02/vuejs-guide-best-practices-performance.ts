import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "vuejs-guide-best-practices-performance",
    "type": "article",
    "title": "Vue — Performance Best Practices",
    "url": "https://vuejs.org/guide/best-practices/performance"
} satisfies PublicationSeed;
export default publication;
