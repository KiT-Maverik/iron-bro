import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-002.md
 * Referenced by: signals/frontend/FE-005.md
 * Referenced by: signals/frontend/FE-006.md
 * Referenced by: signals/frontend/react/FE-RE-003.md
 * Referenced by: signals/frontend/react/FE-RE-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-you-might-not-need-an-effect',
    type: 'article',
    title: 'React — You Might Not Need an Effect',
    url: 'https://react.dev/learn/you-might-not-need-an-effect',
} satisfies PublicationSeed;

export default publication;
