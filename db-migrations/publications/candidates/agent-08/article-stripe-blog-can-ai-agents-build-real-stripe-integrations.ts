import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-017.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-stripe-blog-can-ai-agents-build-real-stripe-integrations',
    type: 'article',
    title: 'Can AI agents build real Stripe integrations? We built a benchmark to find out',
    url: 'https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations',
} satisfies PublicationSeed;

export default publication;
