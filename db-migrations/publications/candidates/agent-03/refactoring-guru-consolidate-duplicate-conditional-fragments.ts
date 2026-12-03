import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-consolidate-duplicate-conditional-fragments",
    "type": "article",
    "title": "Refactoring.Guru — Consolidate Duplicate Conditional Fragments",
    "url": "https://refactoring.guru/consolidate-duplicate-conditional-fragments"
} satisfies PublicationSeed;
export default publication;
