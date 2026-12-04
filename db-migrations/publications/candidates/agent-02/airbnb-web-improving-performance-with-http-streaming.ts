import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/ssr/FE-SSR-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'airbnb-web-improving-performance-with-http-streaming',
    type: 'article',
    title: 'Airbnb Tech Blog — Improving performance with HTTP streaming',
    url: 'https://airbnb.tech/web/improving-performance-with-http-streaming/',
} satisfies PublicationSeed;

export default publication;
