import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-prototype",
    "type": "article",
    "title": "Refactoring.Guru — Prototype",
    "url": "https://refactoring.guru/design-patterns/prototype"
} satisfies PublicationSeed;
export default publication;
