import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "nextjs-docs-app-api-reference-functions-redirect",
    "type": "article",
    "title": "Next.js — redirect API",
    "url": "https://nextjs.org/docs/app/api-reference/functions/redirect"
} satisfies PublicationSeed;
export default publication;
