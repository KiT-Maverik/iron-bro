import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-type-code-with-subclasses",
    "type": "article",
    "title": "Refactoring.Guru — Replace Type Code with Subclasses",
    "url": "https://refactoring.guru/replace-type-code-with-subclasses"
} satisfies PublicationSeed;
export default publication;
