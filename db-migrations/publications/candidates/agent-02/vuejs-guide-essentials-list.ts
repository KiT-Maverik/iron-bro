import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "vuejs-guide-essentials-list",
    "type": "article",
    "title": "Vue — List Rendering: Maintaining State with key",
    "url": "https://vuejs.org/guide/essentials/list"
} satisfies PublicationSeed;
export default publication;
