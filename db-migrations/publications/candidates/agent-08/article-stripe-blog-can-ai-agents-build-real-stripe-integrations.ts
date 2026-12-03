import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-stripe-blog-can-ai-agents-build-real-stripe-integrations',
    type: 'article',
    title: 'Can AI agents build real Stripe integrations? We built a benchmark to find out',
    url: 'https://stripe.com/blog/can-ai-agents-build-real-stripe-integrations',
} satisfies PublicationSeed;

export default publication;
