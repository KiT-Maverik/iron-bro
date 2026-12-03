import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-move-method",
    "type": "article",
    "title": "Refactoring.Guru — Move Method",
    "url": "https://refactoring.guru/move-method"
} satisfies PublicationSeed;
export default publication;
