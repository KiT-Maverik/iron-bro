import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-shopify-shopify-app-rebuild',
    type: 'article',
    title: 'How we rebuilt the Shopify app in 12 weeks',
    url: 'https://shopify.engineering/shopify-app-rebuild',
} satisfies PublicationSeed;

export default publication;
