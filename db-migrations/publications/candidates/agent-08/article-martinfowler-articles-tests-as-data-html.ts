import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-martinfowler-articles-tests-as-data-html',
    type: 'article',
    title: 'Tests as data: Ensuring AI-generated code does what we want',
    url: 'https://martinfowler.com/articles/tests-as-data.html',
} satisfies PublicationSeed;

export default publication;
