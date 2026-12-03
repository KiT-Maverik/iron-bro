import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-adapter",
    "type": "article",
    "title": "Refactoring.Guru — Adapter",
    "url": "https://refactoring.guru/design-patterns/adapter"
} satisfies PublicationSeed;
export default publication;
