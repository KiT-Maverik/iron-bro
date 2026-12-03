import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 06 candidate; verify original source before merging into the canonical bibliography. */
const publication = {
    "slug": "google-aip-165",
    "type": "article",
    "title": "AIP-165: Criteria-based delete",
    "url": "https://google.aip.dev/165"
} satisfies PublicationSeed;
export default publication;
