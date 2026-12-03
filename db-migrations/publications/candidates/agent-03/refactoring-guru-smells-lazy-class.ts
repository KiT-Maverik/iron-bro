import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-lazy-class",
    "type": "article",
    "title": "Refactoring.Guru — Lazy Class",
    "url": "https://refactoring.guru/smells/lazy-class"
} satisfies PublicationSeed;
export default publication;
