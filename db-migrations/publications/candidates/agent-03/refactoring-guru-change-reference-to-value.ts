import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-change-reference-to-value",
    "type": "article",
    "title": "Refactoring.Guru — Change Reference to Value",
    "url": "https://refactoring.guru/change-reference-to-value"
} satisfies PublicationSeed;
export default publication;
