import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "vuejs-guide-components-props",
    "type": "article",
    "title": "Vue — Props: One-Way Data Flow",
    "url": "https://vuejs.org/guide/components/props"
} satisfies PublicationSeed;
export default publication;
