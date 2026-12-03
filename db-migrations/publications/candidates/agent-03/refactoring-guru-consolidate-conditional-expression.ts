import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-consolidate-conditional-expression",
    "type": "article",
    "title": "Refactoring.Guru — Consolidate Conditional Expression",
    "url": "https://refactoring.guru/consolidate-conditional-expression"
} satisfies PublicationSeed;
export default publication;
