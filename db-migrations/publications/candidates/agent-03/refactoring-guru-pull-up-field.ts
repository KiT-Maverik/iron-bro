import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-pull-up-field",
    "type": "article",
    "title": "Refactoring.Guru — Pull Up Field",
    "url": "https://refactoring.guru/pull-up-field"
} satisfies PublicationSeed;
export default publication;
