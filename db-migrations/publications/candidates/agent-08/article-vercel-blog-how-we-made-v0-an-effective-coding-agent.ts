import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-013.md
 * Referenced by: signals/corporate-articles/CA-014.md
 * Referenced by: signals/corporate-articles/CA-015.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-vercel-blog-how-we-made-v0-an-effective-coding-agent',
    type: 'article',
    title: 'How we made v0 an effective coding agent',
    url: 'https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent',
} satisfies PublicationSeed;

export default publication;
