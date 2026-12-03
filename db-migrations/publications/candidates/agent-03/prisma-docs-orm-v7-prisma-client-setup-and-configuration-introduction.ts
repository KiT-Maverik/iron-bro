import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "prisma-docs-orm-v7-prisma-client-setup-and-configuration-introduction",
    "type": "article",
    "title": "Introduction to Prisma Client — Prisma ORM v7",
    "url": "https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/introduction"
} satisfies PublicationSeed;
export default publication;
