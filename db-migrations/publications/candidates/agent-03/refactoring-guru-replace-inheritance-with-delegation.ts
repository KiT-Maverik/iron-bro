import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-inheritance-with-delegation",
    "type": "article",
    "title": "Refactoring.Guru — Replace Inheritance with Delegation",
    "url": "https://refactoring.guru/replace-inheritance-with-delegation"
} satisfies PublicationSeed;
export default publication;
