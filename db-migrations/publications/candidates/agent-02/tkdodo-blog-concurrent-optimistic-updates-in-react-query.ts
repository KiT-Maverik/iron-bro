import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tkdodo-blog-concurrent-optimistic-updates-in-react-query",
    "type": "article",
    "title": "TkDodo — Concurrent Optimistic Updates in React Query",
    "url": "https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query"
} satisfies PublicationSeed;
export default publication;
