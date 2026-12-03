import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-choosing-the-state-structure',
    type: 'article',
    title: 'React — Choosing the State Structure',
    url: 'https://react.dev/learn/choosing-the-state-structure',
} satisfies PublicationSeed;

export default publication;
