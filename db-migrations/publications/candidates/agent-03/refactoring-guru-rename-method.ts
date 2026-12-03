import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-rename-method",
    "type": "article",
    "title": "Refactoring.Guru — Rename Method",
    "url": "https://refactoring.guru/rename-method"
} satisfies PublicationSeed;
export default publication;
