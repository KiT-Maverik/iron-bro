import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "nextjs-learn-dashboard-app-fetching-data",
    "type": "article",
    "title": "Next.js Learn — Fetching Data",
    "url": "https://nextjs.org/learn/dashboard-app/fetching-data"
} satisfies PublicationSeed;
export default publication;
