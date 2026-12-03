import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "martin-fowler-tests-as-data",
    type: 'article',
    title: "Tests as data",
    url: "https://martinfowler.com/articles/tests-as-data.html",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
