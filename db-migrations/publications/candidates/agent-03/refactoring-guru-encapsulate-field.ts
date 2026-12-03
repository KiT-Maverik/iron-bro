import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-encapsulate-field",
    "type": "article",
    "title": "Refactoring.Guru — Encapsulate Field",
    "url": "https://refactoring.guru/encapsulate-field"
} satisfies PublicationSeed;
export default publication;
