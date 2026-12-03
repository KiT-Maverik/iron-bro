import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "learn-microsoft-en-us-ef-core-performance-efficient-querying",
    "type": "article",
    "title": "Efficient Querying — EF Core",
    "url": "https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying"
} satisfies PublicationSeed;
export default publication;
