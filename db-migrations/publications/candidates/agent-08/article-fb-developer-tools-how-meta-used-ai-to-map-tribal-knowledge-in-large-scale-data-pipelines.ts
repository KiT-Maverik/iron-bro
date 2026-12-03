import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-023.md
 * Referenced by: signals/corporate-articles/CA-024.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-fb-developer-tools-how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines',
    type: 'article',
    title: 'How Meta Used AI to Map Tribal Knowledge in Large-Scale Data Pipelines',
    url: 'https://engineering.fb.com/2026/04/06/developer-tools/how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines/',
} satisfies PublicationSeed;

export default publication;
