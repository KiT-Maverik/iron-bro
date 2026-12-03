import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-234",
    "type": "article",
    "title": "AIP-234: Batch methods: Update",
    "url": "https://google.aip.dev/234"
} satisfies PublicationSeed;
export default publication;
