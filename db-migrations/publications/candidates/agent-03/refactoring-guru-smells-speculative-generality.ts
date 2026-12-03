import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-speculative-generality",
    "type": "article",
    "title": "Refactoring.Guru — Speculative Generality",
    "url": "https://refactoring.guru/smells/speculative-generality"
} satisfies PublicationSeed;
export default publication;
