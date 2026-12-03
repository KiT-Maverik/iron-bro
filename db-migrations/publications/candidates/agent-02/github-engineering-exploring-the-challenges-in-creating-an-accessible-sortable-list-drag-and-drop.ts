import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/accessibility/FE-AX-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'github-engineering-exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop',
    type: 'article',
    title: 'GitHub Engineering — Exploring the challenges in creating an accessible sortable list',
    url: 'https://github.blog/engineering/exploring-the-challenges-in-creating-an-accessible-sortable-list-drag-and-drop/',
} satisfies PublicationSeed;

export default publication;
