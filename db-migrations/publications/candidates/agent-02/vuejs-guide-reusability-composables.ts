import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "vuejs-guide-reusability-composables",
    "type": "article",
    "title": "Vue — Composables: Return Values",
    "url": "https://vuejs.org/guide/reusability/composables"
} satisfies PublicationSeed;
export default publication;
