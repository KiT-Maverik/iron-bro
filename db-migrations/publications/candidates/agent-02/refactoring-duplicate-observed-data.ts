import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 candidate: verify official page title and metadata before curated integration. */
const publication = {
    "slug": "refactoring-duplicate-observed-data",
    "type": "article",
    "title": "Refactoring.Guru — Duplicate Observed Data",
    "url": "https://refactoring.guru/duplicate-observed-data"
} satisfies PublicationSeed;
export default publication;
