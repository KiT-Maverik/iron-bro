import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-alternative-classes-with-different-interfaces",
    "type": "article",
    "title": "Refactoring.Guru — Alternative Classes with Different Interfaces",
    "url": "https://refactoring.guru/smells/alternative-classes-with-different-interfaces"
} satisfies PublicationSeed;
export default publication;
