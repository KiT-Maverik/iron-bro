import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-033.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-fb-security-catching-bugs-before-they-land-jittestings-human-on-the-loop-approach-at-full-scale',
    type: 'article',
    title: 'Catching Bugs Before They Land: JiTTesting’s Human-on-the-Loop Approach at Full Scale',
    url: 'https://engineering.fb.com/2026/10/29/security/catching-bugs-before-they-land-jittestings-human-on-the-loop-approach-at-full-scale/',
} satisfies PublicationSeed;

export default publication;
