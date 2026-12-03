import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "nextjs-docs-app-getting-started-revalidating",
    "type": "article",
    "title": "Next.js — Getting Started: Revalidating",
    "url": "https://nextjs.org/docs/app/getting-started/revalidating"
} satisfies PublicationSeed;
export default publication;
