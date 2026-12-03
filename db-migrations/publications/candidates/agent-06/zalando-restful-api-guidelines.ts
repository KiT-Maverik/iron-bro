import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Proposed source, awaiting integrator bibliography verification. */
const publication = {
    "slug": "zalando-restful-api-guidelines",
    "type": "article",
    "title": "Zalando RESTful API and Event Guidelines",
    "url": "https://opensource.zalando.com/restful-api-guidelines/"
} satisfies PublicationSeed;
export default publication;
