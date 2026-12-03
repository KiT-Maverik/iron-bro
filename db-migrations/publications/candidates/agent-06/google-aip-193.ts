import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-193",
    "type": "article",
    "title": "AIP-193: Errors",
    "url": "https://google.aip.dev/193"
} satisfies PublicationSeed;
export default publication;
