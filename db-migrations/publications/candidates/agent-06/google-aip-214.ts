import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 06 candidate; verify original source before merging into the canonical bibliography. */
const publication = {
    "slug": "google-aip-214",
    "type": "article",
    "title": "AIP-214: Resource expiration",
    "url": "https://google.aip.dev/214"
} satisfies PublicationSeed;
export default publication;
