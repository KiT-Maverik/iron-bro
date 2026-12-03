import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 06 candidate; verify original source before merging into the canonical bibliography. */
const publication = {
    "slug": "google-aip-128",
    "type": "article",
    "title": "Google AIP-128: Declarative-friendly interfaces",
    "url": "https://google.aip.dev/128"
} satisfies PublicationSeed;
export default publication;
