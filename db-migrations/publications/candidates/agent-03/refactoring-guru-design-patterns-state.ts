import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-state",
    "type": "article",
    "title": "Refactoring.Guru — State",
    "url": "https://refactoring.guru/design-patterns/state"
} satisfies PublicationSeed;
export default publication;
