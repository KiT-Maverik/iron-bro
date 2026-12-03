import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/FE-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'kentcdodds-blog-fix-the-slow-render-before-you-fix-the-re-render',
    type: 'article',
    title: 'Kent C. Dodds — Fix the Slow Render Before You Fix the Re-render',
    url: 'https://kentcdodds.com/blog/fix-the-slow-render-before-you-fix-the-re-render',
} satisfies PublicationSeed;

export default publication;
