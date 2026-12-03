import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-add-parameter",
    "type": "article",
    "title": "Refactoring.Guru — Add Parameter",
    "url": "https://refactoring.guru/add-parameter"
} satisfies PublicationSeed;
export default publication;
