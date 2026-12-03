import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-inappropriate-intimacy",
    "type": "article",
    "title": "Refactoring.Guru — Inappropriate Intimacy",
    "url": "https://refactoring.guru/smells/inappropriate-intimacy"
} satisfies PublicationSeed;
export default publication;
