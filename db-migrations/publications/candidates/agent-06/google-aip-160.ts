import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-160",
    "type": "article",
    "title": "AIP-160: Filtering",
    "url": "https://google.aip.dev/160"
} satisfies PublicationSeed;
export default publication;
