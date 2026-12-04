import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-012.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-googleblog-agent-distraction',
    type: 'article',
    title: 'Agent Distraction',
    url: 'https://developers.googleblog.com/agent-distraction/',
} satisfies PublicationSeed;

export default publication;
