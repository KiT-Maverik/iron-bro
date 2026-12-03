import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-visitor",
    "type": "article",
    "title": "Refactoring.Guru — Visitor",
    "url": "https://refactoring.guru/design-patterns/visitor"
} satisfies PublicationSeed;
export default publication;
