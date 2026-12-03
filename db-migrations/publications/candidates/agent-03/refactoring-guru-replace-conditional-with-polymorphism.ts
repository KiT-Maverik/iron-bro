import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-conditional-with-polymorphism",
    "type": "article",
    "title": "Refactoring.Guru — Replace Conditional with Polymorphism",
    "url": "https://refactoring.guru/replace-conditional-with-polymorphism"
} satisfies PublicationSeed;
export default publication;
