import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-move-field",
    "type": "article",
    "title": "Refactoring.Guru — Move Field",
    "url": "https://refactoring.guru/move-field"
} satisfies PublicationSeed;
export default publication;
