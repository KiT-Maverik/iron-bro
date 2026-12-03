import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-airbnb-infrastructure-accelerating-large-scale-test-migration-with-llms',
    type: 'article',
    title: 'Accelerating large-scale test migration with LLMs',
    url: 'https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/',
} satisfies PublicationSeed;

export default publication;
