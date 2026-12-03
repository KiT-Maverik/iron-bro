import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tkdodo-blog-placeholder-and-initial-data-in-react-query",
    "type": "article",
    "title": "TkDodo — Placeholder and Initial Data in React Query",
    "url": "https://tkdodo.eu/blog/placeholder-and-initial-data-in-react-query"
} satisfies PublicationSeed;
export default publication;
