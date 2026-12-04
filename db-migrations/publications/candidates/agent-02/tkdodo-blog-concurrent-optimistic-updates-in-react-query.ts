import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/tanstack-query/FE-TQ-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tkdodo-blog-concurrent-optimistic-updates-in-react-query',
    type: 'article',
    title: 'TkDodo — Concurrent Optimistic Updates in React Query',
    url: 'https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query',
} satisfies PublicationSeed;

export default publication;
