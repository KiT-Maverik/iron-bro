import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-009.md
 * Referenced by: signals/corporate-articles/CA-010.md
 * Referenced by: signals/corporate-articles/CA-011.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-youtube-watch-6tjfjhpjvh0',
    type: 'article',
    title: 'I Let Agents Refactor My Codebase for 3 Weeks. Then I Read the Code.',
    url: 'https://www.youtube.com/watch?v=6TjFjHPjVH0',
} satisfies PublicationSeed;

export default publication;
