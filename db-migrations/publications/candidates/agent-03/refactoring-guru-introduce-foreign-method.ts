import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-introduce-foreign-method",
    "type": "article",
    "title": "Refactoring.Guru — Introduce Foreign Method",
    "url": "https://refactoring.guru/introduce-foreign-method"
} satisfies PublicationSeed;
export default publication;
