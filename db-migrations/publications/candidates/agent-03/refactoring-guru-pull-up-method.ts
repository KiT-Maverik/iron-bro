import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-pull-up-method",
    "type": "article",
    "title": "Refactoring.Guru — Pull Up Method",
    "url": "https://refactoring.guru/pull-up-method"
} satisfies PublicationSeed;
export default publication;
