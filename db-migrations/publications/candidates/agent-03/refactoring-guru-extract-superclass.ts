import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-extract-superclass",
    "type": "article",
    "title": "Refactoring.Guru — Extract Superclass",
    "url": "https://refactoring.guru/extract-superclass"
} satisfies PublicationSeed;
export default publication;
