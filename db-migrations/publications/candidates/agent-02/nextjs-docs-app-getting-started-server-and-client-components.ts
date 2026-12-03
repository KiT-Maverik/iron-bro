import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-010.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'nextjs-docs-app-getting-started-server-and-client-components',
    type: 'article',
    title: 'Next.js — Server and Client Components',
    url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components',
} satisfies PublicationSeed;

export default publication;
