import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "web-articles-avoid-large-complex-layouts-and-layout-thrashing",
    "type": "article",
    "title": "web.dev — Avoid Large, Complex Layouts and Layout Thrashing",
    "url": "https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing"
} satisfies PublicationSeed;
export default publication;
