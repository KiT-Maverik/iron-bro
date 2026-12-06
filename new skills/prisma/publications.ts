import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Draft source metadata: these are original pinned skill documents, not publication endorsements. */
export const prismaSkillPublicationSeeds = [
    {
        slug: 'prisma-skill-prisma-cli',
        type: 'article',
        title: 'Prisma Skills — Prisma ORM 7 CLI Reference',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-cli/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-client-api',
        type: 'article',
        title: 'Prisma Skills — Prisma Client API Reference',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-client-api/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-compute',
        type: 'article',
        title: 'Prisma Skills — Prisma Compute',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-compute/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-driver-adapter-implementation',
        type: 'article',
        title: 'Prisma Skills — Prisma SQL Driver Adapter Implementation',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-driver-adapter-implementation/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-mongodb-upgrade',
        type: 'article',
        title: 'Prisma Skills — Prisma MongoDB Upgrade Path',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-mongodb-upgrade/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-postgres-upgrade',
        type: 'article',
        title: 'Prisma Skills — Prisma Postgres Upgrade to ORM 8',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-postgres-upgrade/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-upgrade-v7',
        type: 'article',
        title: 'Prisma Skills — Upgrade to Prisma ORM 7',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-upgrade-v7/SKILL.md',
        publisher: 'Prisma',
    },
    {
        slug: 'prisma-skill-prisma-postgres-setup',
        type: 'article',
        title: 'Prisma Skills — Prisma Postgres Setup',
        url: 'https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-postgres-setup/SKILL.md',
        publisher: 'Prisma',
    },
] as const satisfies readonly PublicationSeed[];
