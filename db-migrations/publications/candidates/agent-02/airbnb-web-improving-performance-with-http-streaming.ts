import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "airbnb-web-improving-performance-with-http-streaming",
    "type": "article",
    "title": "Airbnb Tech Blog — Improving performance with HTTP streaming",
    "url": "https://airbnb.tech/web/improving-performance-with-http-streaming/"
} satisfies PublicationSeed;
export default publication;
