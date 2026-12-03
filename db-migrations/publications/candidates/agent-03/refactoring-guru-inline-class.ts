import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-inline-class",
    "type": "article",
    "title": "Refactoring.Guru — Inline Class",
    "url": "https://refactoring.guru/inline-class"
} satisfies PublicationSeed;
export default publication;
