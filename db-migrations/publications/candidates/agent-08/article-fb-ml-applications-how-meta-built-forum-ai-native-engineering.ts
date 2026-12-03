import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-028.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-fb-ml-applications-how-meta-built-forum-ai-native-engineering',
    type: 'article',
    title: 'How Meta Built Forum With AI-Native Engineering',
    url: 'https://engineering.fb.com/2026/10/15/ml-applications/how-meta-built-forum-ai-native-engineering/',
} satisfies PublicationSeed;

export default publication;
