import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify exact publication title/URL before curated integration. */
const publication = {
    "slug": "vuejs-style-guide-rules-essential-html",
    "type": "article",
    "title": "Vue — Essential Style Guide: Use keyed v-for",
    "url": "https://vuejs.org/style-guide/rules-essential.html"
} satisfies PublicationSeed;
export default publication;
