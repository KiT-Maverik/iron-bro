import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tkdodo-blog-react-query-fa-qs",
    "type": "article",
    "title": "TkDodo — React Query FAQs",
    "url": "https://tkdodo.eu/blog/react-query-fa-qs"
} satisfies PublicationSeed;
export default publication;
