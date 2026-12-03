import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-data-class",
    "type": "article",
    "title": "Refactoring.Guru — Data Class",
    "url": "https://refactoring.guru/smells/data-class"
} satisfies PublicationSeed;
export default publication;
