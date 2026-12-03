import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-129",
    "type": "article",
    "title": "AIP-129: Server-modified values and defaults",
    "url": "https://google.aip.dev/129"
} satisfies PublicationSeed;
export default publication;
