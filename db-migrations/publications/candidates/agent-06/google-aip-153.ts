import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-153",
    "type": "article",
    "title": "AIP-153: Import and export",
    "url": "https://google.aip.dev/153"
} satisfies PublicationSeed;
export default publication;
