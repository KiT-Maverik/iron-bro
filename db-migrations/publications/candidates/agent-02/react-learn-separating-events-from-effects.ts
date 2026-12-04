import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-005.md
 * Referenced by: signals/frontend/react/FE-RE-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-separating-events-from-effects',
    type: 'article',
    title: 'React — Separating Events from Effects',
    url: 'https://react.dev/learn/separating-events-from-effects',
} satisfies PublicationSeed;

export default publication;
