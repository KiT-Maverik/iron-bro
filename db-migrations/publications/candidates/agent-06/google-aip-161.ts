import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-161",
    "type": "article",
    "title": "AIP-161: Field masks",
    "url": "https://google.aip.dev/161"
} satisfies PublicationSeed;
export default publication;
