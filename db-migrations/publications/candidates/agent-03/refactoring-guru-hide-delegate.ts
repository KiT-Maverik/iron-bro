import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-hide-delegate",
    "type": "article",
    "title": "Refactoring.Guru — Hide Delegate",
    "url": "https://refactoring.guru/hide-delegate"
} satisfies PublicationSeed;
export default publication;
