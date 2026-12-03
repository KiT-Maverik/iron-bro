import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-remove-assignments-to-parameters",
    "type": "article",
    "title": "Refactoring.Guru — Remove Assignments to Parameters",
    "url": "https://refactoring.guru/remove-assignments-to-parameters"
} satisfies PublicationSeed;
export default publication;
