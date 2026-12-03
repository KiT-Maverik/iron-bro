import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tanstack-query-docs-framework-react-guides-render-optimizations',
    type: 'article',
    title: 'TanStack Query — Render Optimizations',
    url: 'https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations',
} satisfies PublicationSeed;

export default publication;
