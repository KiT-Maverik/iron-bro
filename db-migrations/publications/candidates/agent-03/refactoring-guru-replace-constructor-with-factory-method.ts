import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-constructor-with-factory-method",
    "type": "article",
    "title": "Refactoring.Guru — Replace Constructor with Factory Method",
    "url": "https://refactoring.guru/replace-constructor-with-factory-method"
} satisfies PublicationSeed;
export default publication;
