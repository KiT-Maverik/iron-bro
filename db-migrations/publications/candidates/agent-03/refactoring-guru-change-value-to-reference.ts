import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-change-value-to-reference",
    "type": "article",
    "title": "Refactoring.Guru — Change Value to Reference",
    "url": "https://refactoring.guru/change-value-to-reference"
} satisfies PublicationSeed;
export default publication;
