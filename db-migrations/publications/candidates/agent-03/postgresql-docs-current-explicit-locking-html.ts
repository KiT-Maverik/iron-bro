import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "postgresql-docs-current-explicit-locking-html",
    "type": "article",
    "title": "Explicit Locking — PostgreSQL documentation",
    "url": "https://www.postgresql.org/docs/current/explicit-locking.html"
} satisfies PublicationSeed;
export default publication;
