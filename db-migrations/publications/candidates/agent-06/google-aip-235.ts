import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-235",
    "type": "article",
    "title": "AIP-235: Batch methods: Delete",
    "url": "https://google.aip.dev/235"
} satisfies PublicationSeed;
export default publication;
