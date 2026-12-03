import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-comments",
    "type": "article",
    "title": "Refactoring.Guru — Comments",
    "url": "https://refactoring.guru/smells/comments"
} satisfies PublicationSeed;
export default publication;
