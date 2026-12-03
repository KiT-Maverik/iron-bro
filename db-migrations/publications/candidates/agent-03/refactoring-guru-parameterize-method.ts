import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-parameterize-method",
    "type": "article",
    "title": "Refactoring.Guru — Parameterize Method",
    "url": "https://refactoring.guru/parameterize-method"
} satisfies PublicationSeed;
export default publication;
