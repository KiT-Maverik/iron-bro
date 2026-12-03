import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-change-unidirectional-association-to-bidirectional",
    "type": "article",
    "title": "Refactoring.Guru — Change Unidirectional Association to Bidirectional",
    "url": "https://refactoring.guru/change-unidirectional-association-to-bidirectional"
} satisfies PublicationSeed;
export default publication;
