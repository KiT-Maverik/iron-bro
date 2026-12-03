import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "nextjs-docs-app-getting-started-server-and-client-components",
    "type": "article",
    "title": "Next.js — Server and Client Components",
    "url": "https://nextjs.org/docs/app/getting-started/server-and-client-components"
} satisfies PublicationSeed;
export default publication;
