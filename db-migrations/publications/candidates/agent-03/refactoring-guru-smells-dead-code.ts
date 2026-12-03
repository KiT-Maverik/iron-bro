import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-dead-code",
    "type": "article",
    "title": "Refactoring.Guru — Dead Code",
    "url": "https://refactoring.guru/smells/dead-code"
} satisfies PublicationSeed;
export default publication;
