import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 source citation; check exact page title and publication metadata at integration. */
const publication = {
    "slug": "web-articles-optimize-cls",
    "type": "article",
    "title": "web.dev — Optimize Cumulative Layout Shift",
    "url": "https://web.dev/articles/optimize-cls"
} satisfies PublicationSeed;
export default publication;
