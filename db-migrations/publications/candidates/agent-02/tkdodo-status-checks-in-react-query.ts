import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Typed editorial candidate: verify final publication identity at integration. */
const publication = {
    "slug": "tkdodo-status-checks-in-react-query",
    "type": "article",
    "title": "TkDodo — Status Checks in React Query",
    "url": "https://tkdodo.eu/status-checks-in-react-query"
} satisfies PublicationSeed;
export default publication;
