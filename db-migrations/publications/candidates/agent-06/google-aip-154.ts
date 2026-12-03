import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Proposed source, awaiting integrator bibliography verification. */
const publication = {
    "slug": "google-aip-154",
    "type": "article",
    "title": "AIP-154: Resource freshness validation",
    "url": "https://google.aip.dev/154"
} satisfies PublicationSeed;
export default publication;
