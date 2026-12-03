import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial citation candidate; integrator validates before canonical import. */
const publication = {
    "slug": "learn-microsoft-en-us-ef-core-performance-efficient-updating",
    "type": "article",
    "title": "Efficient Updating — EF Core",
    "url": "https://learn.microsoft.com/en-us/ef/core/performance/efficient-updating"
} satisfies PublicationSeed;
export default publication;
