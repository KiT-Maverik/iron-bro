import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-extract-interface",
    "type": "article",
    "title": "Refactoring.Guru — Extract Interface",
    "url": "https://refactoring.guru/extract-interface"
} satisfies PublicationSeed;
export default publication;
