import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/react/FE-RE-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-preserving-and-resetting-state',
    type: 'article',
    title: 'React — Preserving and Resetting State',
    url: 'https://react.dev/learn/preserving-and-resetting-state',
} satisfies PublicationSeed;

export default publication;
