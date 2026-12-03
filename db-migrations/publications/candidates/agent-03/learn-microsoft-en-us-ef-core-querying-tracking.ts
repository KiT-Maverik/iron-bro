import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "learn-microsoft-en-us-ef-core-querying-tracking",
    "type": "article",
    "title": "Tracking vs. No-Tracking Queries — EF Core",
    "url": "https://learn.microsoft.com/en-us/ef/core/querying/tracking"
} satisfies PublicationSeed;
export default publication;
