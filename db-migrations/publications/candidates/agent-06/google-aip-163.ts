import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-163",
    "type": "article",
    "title": "AIP-163: Change validation",
    "url": "https://google.aip.dev/163"
} satisfies PublicationSeed;
export default publication;
