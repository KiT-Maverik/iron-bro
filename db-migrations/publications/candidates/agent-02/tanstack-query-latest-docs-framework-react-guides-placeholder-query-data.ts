import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/tanstack-query/FE-TQ-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tanstack-query-latest-docs-framework-react-guides-placeholder-query-data',
    type: 'article',
    title: 'TanStack Query — Placeholder Query Data',
    url: 'https://tanstack.com/query/latest/docs/framework/react/guides/placeholder-query-data',
} satisfies PublicationSeed;

export default publication;
