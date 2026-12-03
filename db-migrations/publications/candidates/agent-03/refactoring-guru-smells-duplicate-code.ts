import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "refactoring-guru-smells-duplicate-code",
    "type": "article",
    "title": "Refactoring.Guru — Duplicate Code",
    "url": "https://refactoring.guru/smells/duplicate-code"
} satisfies PublicationSeed;
export default publication;
