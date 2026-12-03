import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-032.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-shopify-shopify-app-rebuild',
    type: 'article',
    title: 'How we rebuilt the Shopify app in 12 weeks',
    url: 'https://shopify.engineering/shopify-app-rebuild',
} satisfies PublicationSeed;

export default publication;
