import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-151",
    "type": "article",
    "title": "AIP-151: Long-running operations",
    "url": "https://google.aip.dev/151"
} satisfies PublicationSeed;
export default publication;
