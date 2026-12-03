import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-observer",
    "type": "article",
    "title": "Refactoring.Guru — Observer",
    "url": "https://refactoring.guru/design-patterns/observer"
} satisfies PublicationSeed;
export default publication;
