import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-164",
    "type": "article",
    "title": "AIP-164: Soft delete",
    "url": "https://google.aip.dev/164"
} satisfies PublicationSeed;
export default publication;
