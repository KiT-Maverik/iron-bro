import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-singleton",
    "type": "article",
    "title": "Refactoring.Guru — Singleton",
    "url": "https://refactoring.guru/design-patterns/singleton"
} satisfies PublicationSeed;
export default publication;
