import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-flyweight",
    "type": "article",
    "title": "Refactoring.Guru — Flyweight",
    "url": "https://refactoring.guru/design-patterns/flyweight"
} satisfies PublicationSeed;
export default publication;
