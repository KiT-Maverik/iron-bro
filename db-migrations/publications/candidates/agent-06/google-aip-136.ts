import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "google-aip-136",
    "type": "article",
    "title": "AIP-136: Custom methods",
    "url": "https://google.aip.dev/136"
} satisfies PublicationSeed;
export default publication;
