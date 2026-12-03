import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-pull-up-constructor-body",
    "type": "article",
    "title": "Refactoring.Guru — Pull Up Constructor Body",
    "url": "https://refactoring.guru/pull-up-constructor-body"
} satisfies PublicationSeed;
export default publication;
