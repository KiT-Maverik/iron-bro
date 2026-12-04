import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-004.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'refactoring-duplicate-observed-data',
    type: 'article',
    title: 'Refactoring.Guru — Duplicate Observed Data',
    url: 'https://refactoring.guru/duplicate-observed-data',
} satisfies PublicationSeed;

export default publication;
