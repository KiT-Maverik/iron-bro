import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/tanstack-query/FE-TQ-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tkdodo-blog-react-query-error-handling',
    type: 'article',
    title: 'TkDodo — React Query Error Handling',
    url: 'https://tkdodo.eu/blog/react-query-error-handling',
} satisfies PublicationSeed;

export default publication;
