import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "michaelnthiessen-bulletproof-watchers-in-vue",
    "type": "article",
    "title": "Michael Thiessen — Bulletproof Watchers in Vue",
    "url": "https://michaelnthiessen.com/bulletproof-watchers-in-vue/"
} satisfies PublicationSeed;
export default publication;
