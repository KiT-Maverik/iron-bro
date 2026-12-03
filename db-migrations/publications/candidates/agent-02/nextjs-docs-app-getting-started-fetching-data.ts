import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "nextjs-docs-app-getting-started-fetching-data",
    "type": "article",
    "title": "Next.js — Getting Started: Fetching Data",
    "url": "https://nextjs.org/docs/app/getting-started/fetching-data"
} satisfies PublicationSeed;
export default publication;
