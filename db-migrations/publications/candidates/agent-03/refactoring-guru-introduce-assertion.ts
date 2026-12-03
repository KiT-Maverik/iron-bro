import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-introduce-assertion",
    "type": "article",
    "title": "Refactoring.Guru — Introduce Assertion",
    "url": "https://refactoring.guru/introduce-assertion"
} satisfies PublicationSeed;
export default publication;
