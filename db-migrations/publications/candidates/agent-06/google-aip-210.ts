import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 06 candidate; verify original source before merging into the canonical bibliography. */
const publication = {
    "slug": "google-aip-210",
    "type": "article",
    "title": "Google AIP-210: Unicode",
    "url": "https://google.aip.dev/210"
} satisfies PublicationSeed;
export default publication;
