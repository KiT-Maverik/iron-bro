import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "postgresql-docs-current-using-explain-html",
    "type": "article",
    "title": "Using EXPLAIN — PostgreSQL documentation",
    "url": "https://www.postgresql.org/docs/current/using-explain.html"
} satisfies PublicationSeed;
export default publication;
