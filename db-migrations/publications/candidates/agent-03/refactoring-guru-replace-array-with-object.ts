import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-array-with-object",
    "type": "article",
    "title": "Refactoring.Guru — Replace Array with Object",
    "url": "https://refactoring.guru/replace-array-with-object"
} satisfies PublicationSeed;
export default publication;
