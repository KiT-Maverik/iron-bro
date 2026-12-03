import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-introduce-null-object",
    "type": "article",
    "title": "Refactoring.Guru — Introduce Null Object",
    "url": "https://refactoring.guru/introduce-null-object"
} satisfies PublicationSeed;
export default publication;
