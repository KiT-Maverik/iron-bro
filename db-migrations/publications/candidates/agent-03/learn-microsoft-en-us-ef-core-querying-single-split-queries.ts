import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "learn-microsoft-en-us-ef-core-querying-single-split-queries",
    "type": "article",
    "title": "Single vs. Split Queries — EF Core",
    "url": "https://learn.microsoft.com/en-us/ef/core/querying/single-split-queries"
} satisfies PublicationSeed;
export default publication;
