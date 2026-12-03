import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-change-bidirectional-association-to-unidirectional",
    "type": "article",
    "title": "Refactoring.Guru — Change Bidirectional Association to Unidirectional",
    "url": "https://refactoring.guru/change-bidirectional-association-to-unidirectional"
} satisfies PublicationSeed;
export default publication;
