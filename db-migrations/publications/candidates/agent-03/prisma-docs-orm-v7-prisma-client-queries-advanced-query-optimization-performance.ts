import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "prisma-docs-orm-v7-prisma-client-queries-advanced-query-optimization-performance",
    "type": "article",
    "title": "Query optimization — Prisma ORM v7",
    "url": "https://www.prisma.io/docs/orm/v7/prisma-client/queries/advanced/query-optimization-performance"
} satisfies PublicationSeed;
export default publication;
