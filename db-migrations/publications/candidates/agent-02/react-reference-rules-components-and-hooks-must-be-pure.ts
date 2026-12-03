import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/react/FE-RE-007.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'react-reference-rules-components-and-hooks-must-be-pure',
    type: 'article',
    title: 'React — Components and Hooks Must Be Pure',
    url: 'https://react.dev/reference/rules/components-and-hooks-must-be-pure',
} satisfies PublicationSeed;

export default publication;
