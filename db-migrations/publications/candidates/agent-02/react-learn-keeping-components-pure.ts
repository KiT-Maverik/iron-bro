import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/react/FE-RE-007.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-learn-keeping-components-pure',
    type: 'article',
    title: 'React — Keeping Components Pure',
    url: 'https://react.dev/learn/keeping-components-pure',
} satisfies PublicationSeed;

export default publication;
