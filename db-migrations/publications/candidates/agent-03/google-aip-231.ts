import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "google-aip-231",
    "type": "article",
    "title": "AIP-231: Batch methods: Get",
    "url": "https://google.aip.dev/231"
} satisfies PublicationSeed;
export default publication;
