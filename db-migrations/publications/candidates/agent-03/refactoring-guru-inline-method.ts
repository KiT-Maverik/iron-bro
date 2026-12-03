import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-inline-method",
    "type": "article",
    "title": "Refactoring.Guru — Inline Method",
    "url": "https://refactoring.guru/inline-method"
} satisfies PublicationSeed;
export default publication;
