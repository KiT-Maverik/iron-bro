import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-design-patterns-strategy",
    "type": "article",
    "title": "Refactoring.Guru — Strategy",
    "url": "https://refactoring.guru/design-patterns/strategy"
} satisfies PublicationSeed;
export default publication;
