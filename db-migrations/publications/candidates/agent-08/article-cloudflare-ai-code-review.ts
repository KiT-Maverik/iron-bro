import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-034.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-cloudflare-ai-code-review',
    type: 'article',
    title: 'Orchestrating AI Code Review at scale',
    url: 'https://blog.cloudflare.com/ai-code-review/',
} satisfies PublicationSeed;

export default publication;
