import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/tanstack-query/FE-TQ-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tanstack-query-latest-docs-framework-react-guides-optimistic-updates',
    type: 'article',
    title: 'TanStack Query — Optimistic Updates',
    url: 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates',
} satisfies PublicationSeed;

export default publication;
