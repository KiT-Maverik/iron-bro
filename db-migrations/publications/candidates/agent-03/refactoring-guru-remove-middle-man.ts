import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-remove-middle-man",
    "type": "article",
    "title": "Refactoring.Guru — Remove Middle Man",
    "url": "https://refactoring.guru/remove-middle-man"
} satisfies PublicationSeed;
export default publication;
