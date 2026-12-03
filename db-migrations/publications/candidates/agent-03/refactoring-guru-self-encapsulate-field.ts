import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-self-encapsulate-field",
    "type": "article",
    "title": "Refactoring.Guru — Self Encapsulate Field",
    "url": "https://refactoring.guru/self-encapsulate-field"
} satisfies PublicationSeed;
export default publication;
