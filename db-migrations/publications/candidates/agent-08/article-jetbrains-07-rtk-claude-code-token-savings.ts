import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-027.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-jetbrains-07-rtk-claude-code-token-savings',
    type: 'article',
    title: 'Does “rtk” skill really cut agent tokens by 60–90%? We tested it',
    url: 'https://blog.jetbrains.com/ai/2026/07/rtk-claude-code-token-savings/',
} satisfies PublicationSeed;

export default publication;
