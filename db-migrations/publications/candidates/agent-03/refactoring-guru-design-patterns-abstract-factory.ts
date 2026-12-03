import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-abstract-factory",
    "type": "article",
    "title": "Refactoring.Guru — Abstract Factory",
    "url": "https://refactoring.guru/design-patterns/abstract-factory"
} satisfies PublicationSeed;
export default publication;
