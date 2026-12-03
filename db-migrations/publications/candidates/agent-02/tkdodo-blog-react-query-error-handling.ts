import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tkdodo-blog-react-query-error-handling",
    "type": "article",
    "title": "TkDodo — React Query Error Handling",
    "url": "https://tkdodo.eu/blog/react-query-error-handling"
} satisfies PublicationSeed;
export default publication;
