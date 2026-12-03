import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "vuejs-guide-scaling-up-ssr",
    "type": "article",
    "title": "Vue — Server-Side Rendering: Hydration Mismatch",
    "url": "https://vuejs.org/guide/scaling-up/ssr"
} satisfies PublicationSeed;
export default publication;
