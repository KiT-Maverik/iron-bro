import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/css/FE-CSS-001.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'joshwcomeau-css-stacking-contexts',
    type: 'article',
    title: 'Josh W. Comeau — What The Heck, z-index?',
    url: 'https://www.joshwcomeau.com/css/stacking-contexts/',
} satisfies PublicationSeed;

export default publication;
