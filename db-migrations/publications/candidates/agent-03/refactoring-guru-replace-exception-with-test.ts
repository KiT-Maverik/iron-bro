import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-replace-exception-with-test",
    "type": "article",
    "title": "Refactoring.Guru — Replace Exception with Test",
    "url": "https://refactoring.guru/replace-exception-with-test"
} satisfies PublicationSeed;
export default publication;
