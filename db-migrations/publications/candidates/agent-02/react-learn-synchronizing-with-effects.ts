import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/react/FE-RE-002.md
 * Referenced by: signals/frontend/react/FE-RE-003.md
 * Referenced by: signals/frontend/react/FE-RE-005.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-synchronizing-with-effects',
    type: 'article',
    title: 'React — Synchronizing with Effects',
    url: 'https://react.dev/learn/synchronizing-with-effects',
} satisfies PublicationSeed;

export default publication;
