import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/accessibility/FE-AX-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'adrianroselli-2023-03-css-only-widgets-are-inaccessible-html',
    type: 'article',
    title: 'Adrian Roselli — CSS-only Widgets Are Inaccessible',
    url: 'https://adrianroselli.com/2023/03/css-only-widgets-are-inaccessible.html',
} satisfies PublicationSeed;

export default publication;
