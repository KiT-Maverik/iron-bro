import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-form-template-method",
    "type": "article",
    "title": "Refactoring.Guru — Form Template Method",
    "url": "https://refactoring.guru/form-template-method"
} satisfies PublicationSeed;
export default publication;
