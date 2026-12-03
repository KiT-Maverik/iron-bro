import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-decompose-conditional",
    "type": "article",
    "title": "Refactoring.Guru — Decompose Conditional",
    "url": "https://refactoring.guru/decompose-conditional"
} satisfies PublicationSeed;
export default publication;
