import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-incomplete-library-class",
    "type": "article",
    "title": "Refactoring.Guru — Incomplete Library Class",
    "url": "https://refactoring.guru/smells/incomplete-library-class"
} satisfies PublicationSeed;
export default publication;
