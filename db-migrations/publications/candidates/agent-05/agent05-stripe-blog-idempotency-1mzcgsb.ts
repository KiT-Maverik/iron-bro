import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'agent05-stripe-blog-idempotency-1mzcgsb',
    type: 'article',
    title: 'Designing robust and predictable APIs with idempotency',
    url: 'https://stripe.com/blog/idempotency',
} satisfies PublicationSeed;

export default publication;
