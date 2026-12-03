import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "google-aip-236",
    "type": "article",
    "title": "Google AIP-236: Policy preview",
    "url": "https://google.aip.dev/236"
} satisfies PublicationSeed;
export default publication;
