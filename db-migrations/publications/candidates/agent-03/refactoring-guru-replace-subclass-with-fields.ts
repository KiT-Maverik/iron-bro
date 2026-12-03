import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-subclass-with-fields",
    "type": "article",
    "title": "Refactoring.Guru — Replace Subclass with Fields",
    "url": "https://refactoring.guru/replace-subclass-with-fields"
} satisfies PublicationSeed;
export default publication;
