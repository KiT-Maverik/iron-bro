import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-template-method",
    "type": "article",
    "title": "Refactoring.Guru — Template Method",
    "url": "https://refactoring.guru/design-patterns/template-method"
} satisfies PublicationSeed;
export default publication;
