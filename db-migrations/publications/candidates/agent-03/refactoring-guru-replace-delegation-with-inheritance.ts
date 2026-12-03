import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-delegation-with-inheritance",
    "type": "article",
    "title": "Refactoring.Guru — Replace Delegation with Inheritance",
    "url": "https://refactoring.guru/replace-delegation-with-inheritance"
} satisfies PublicationSeed;
export default publication;
