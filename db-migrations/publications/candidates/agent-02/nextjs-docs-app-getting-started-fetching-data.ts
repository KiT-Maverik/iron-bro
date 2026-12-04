import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/nextjs/FE-NX-001.md
 * Referenced by: signals/frontend/nextjs/FE-NX-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'nextjs-docs-app-getting-started-fetching-data',
    type: 'article',
    title: 'Next.js — Getting Started: Fetching Data',
    url: 'https://nextjs.org/docs/app/getting-started/fetching-data',
} satisfies PublicationSeed;

export default publication;
