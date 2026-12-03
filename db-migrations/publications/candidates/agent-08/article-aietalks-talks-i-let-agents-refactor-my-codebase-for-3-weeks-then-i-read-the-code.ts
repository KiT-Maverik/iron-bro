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
    slug: 'article-aietalks-talks-i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
    type: 'article',
    title: 'Third-party detailed recap of the talk',
    url: 'https://aietalks.com/talks/i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
} satisfies PublicationSeed;

export default publication;
