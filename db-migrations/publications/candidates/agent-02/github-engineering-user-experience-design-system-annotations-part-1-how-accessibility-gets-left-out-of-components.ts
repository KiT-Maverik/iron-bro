import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-008.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'github-engineering-user-experience-design-system-annotations-part-1-how-accessibility-gets-left-out-of-components',
    type: 'article',
    title: 'Jan Maarten — Design system annotations, part 1: How accessibility gets left out of components',
    url: 'https://github.blog/engineering/user-experience/design-system-annotations-part-1-how-accessibility-gets-left-out-of-components/',
} satisfies PublicationSeed;

export default publication;
