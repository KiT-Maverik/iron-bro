import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "vuejs-guide-essentials-watchers",
    "type": "article",
    "title": "Vue — Watchers: Side Effect Cleanup",
    "url": "https://vuejs.org/guide/essentials/watchers"
} satisfies PublicationSeed;
export default publication;
