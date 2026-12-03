import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/react/FE-RE-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'tkdodo-blog-hooks-dependencies-and-stale-closures',
    type: 'article',
    title: 'TkDodo — Hooks, Dependencies and Stale Closures',
    url: 'https://tkdodo.eu/blog/hooks-dependencies-and-stale-closures',
} satisfies PublicationSeed;

export default publication;
