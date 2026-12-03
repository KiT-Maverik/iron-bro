import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-180",
    "type": "article",
    "title": "AIP-180: Backwards compatibility",
    "url": "https://google.aip.dev/180"
} satisfies PublicationSeed;
export default publication;
