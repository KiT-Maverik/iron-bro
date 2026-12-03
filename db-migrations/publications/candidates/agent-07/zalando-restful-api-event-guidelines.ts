import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: "zalando-restful-api-event-guidelines",
    type: 'article',
    title: "Zalando RESTful API and Event Guidelines",
    url: "https://opensource.zalando.com/restful-api-guidelines/",
    publisher: "Zalando",
} satisfies PublicationSeed;
export default publication;
