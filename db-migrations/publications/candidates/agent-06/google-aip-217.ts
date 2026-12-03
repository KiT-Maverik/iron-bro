import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 06 candidate; verify original source before merging into the canonical bibliography. */
const publication = {
    "slug": "google-aip-217",
    "type": "article",
    "title": "AIP-217: Unreachable resources",
    "url": "https://google.aip.dev/217"
} satisfies PublicationSeed;
export default publication;
