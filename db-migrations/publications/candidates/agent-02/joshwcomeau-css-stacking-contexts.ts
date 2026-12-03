import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "joshwcomeau-css-stacking-contexts",
    "type": "article",
    "title": "Josh W. Comeau — What The Heck, z-index?",
    "url": "https://www.joshwcomeau.com/css/stacking-contexts/"
} satisfies PublicationSeed;
export default publication;
