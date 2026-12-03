import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "vuejs-guide-essentials-computed",
    "type": "article",
    "title": "Vue — Computed Properties",
    "url": "https://vuejs.org/guide/essentials/computed"
} satisfies PublicationSeed;
export default publication;
