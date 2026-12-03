import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-remove-parameter",
    "type": "article",
    "title": "Refactoring.Guru — Remove Parameter",
    "url": "https://refactoring.guru/remove-parameter"
} satisfies PublicationSeed;
export default publication;
